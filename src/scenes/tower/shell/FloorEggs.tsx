import { useEffect } from 'react';
import type { FloorId } from '@/contracts';
import { t } from '@/core/copy';
import { registerInteractable } from '@/core/interactables';
import { findEgg, useJournal } from '@/core/journal';
import { recordStats } from '@/ui/photo/runStats';
import { toast } from '@/ui/dialogs/toasts';
import { FLOOR_EGGS } from './floorEggData';

/** Hidden bingo spots on a floor. Shows a faint glowing note until it has been found. */
export function FloorEggs({ floor }: { floor: FloorId }) {
  const journal = useJournal();
  const eggs = FLOOR_EGGS.filter((e) => e.floor === floor);

  useEffect(() => {
    const offs = eggs.map((egg) =>
      registerInteractable({
        id: `egg-${egg.id}`,
        position: egg.position,
        radius: 2.2,
        verb: t('bingo.verb'),
        label: t('bingo.label'),
        onInteract: () => {
          toast(t(`bingo.floor.${egg.id}`));
          const r = findEgg(egg.id);
          if (!r.isNew) return;
          recordStats({ eggs: r.count });
          toast(t('bingo.progress', { n: r.count }), 'success');
          if (r.all) toast(t('bingo.all'), 'success');
          else if (r.rowDone) toast(t('bingo.row'), 'success');
        },
      }),
    );
    return () => offs.forEach((off) => off());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [floor]);

  return (
    <>
      {eggs
        .filter((e) => !journal.eggs.includes(e.id))
        .map((e) => (
          <mesh key={e.id} position={[e.position[0], 0.35, e.position[2]]} rotation={[0, 0.6, 0]}>
            <boxGeometry args={[0.3, 0.02, 0.22]} />
            <meshStandardMaterial color="#ffe9a8" emissive="#ffcf5a" emissiveIntensity={0.6} />
          </mesh>
        ))}
    </>
  );
}

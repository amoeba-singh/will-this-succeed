import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, MeshStandardMaterial } from 'three';
import { t } from '@/core/copy';
import { registerInteractable } from '@/core/interactables';
import { getJournal, updateJournal, useJournal } from '@/core/journal';
import { bingoComplete, bingoCount } from '@/core/quests';
import { toast } from '@/ui/dialogs/toasts';
import { TROPHY } from './layout';

/** The explorer's trophy. Dull until all 12 bingo squares are found, then it glows and can be claimed. */
export function Trophy() {
  const journal = useJournal();
  const done = bingoComplete(journal.eggs);
  const cup = useRef<Group>(null);
  const mat = useRef<MeshStandardMaterial>(null);

  useEffect(
    () =>
      registerInteractable({
        id: 'explorer-trophy',
        position: [TROPHY.x, 0, TROPHY.z - 1.3],
        radius: 1.9,
        verb: t('bingo.trophy.verb'),
        label: t('bingo.trophy.name'),
        onInteract: () => {
          const j = getJournal();
          if (!bingoComplete(j.eggs)) {
            toast(t('bingo.trophy.locked', { n: bingoCount(j.eggs) }));
          } else if (!j.trophy) {
            updateJournal((x) => ({ ...x, trophy: true }));
            toast(t('bingo.trophy.claim'), 'success');
          } else {
            toast(t('bingo.trophy.again'));
          }
        },
      }),
    [],
  );

  useFrame(({ clock }) => {
    if (cup.current && done) cup.current.rotation.y = clock.elapsedTime * 0.8;
    if (mat.current)
      mat.current.emissiveIntensity = done ? 0.8 + Math.sin(clock.elapsedTime * 3) * 0.4 : 0.05;
  });

  return (
    <group position={[TROPHY.x, 0, TROPHY.z]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.9, 1, 0.9]} />
        <meshStandardMaterial color="#3a3f4f" />
      </mesh>
      <group ref={cup} position={[0, 1.4, 0]}>
        <mesh>
          <cylinderGeometry args={[0.28, 0.14, 0.4, 16]} />
          <meshStandardMaterial
            ref={mat}
            color={done ? '#ffd24a' : '#8d8a7a'}
            emissive="#ffcf5a"
            emissiveIntensity={0.05}
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.2, 8]} />
          <meshStandardMaterial
            color={done ? '#ffd24a' : '#8d8a7a'}
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      </group>
      {done && <pointLight position={[0, 2, 0]} intensity={6} distance={6} color="#ffd98a" />}
    </group>
  );
}

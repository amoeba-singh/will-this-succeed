import { useEffect } from 'react';
import { t } from '@/core/copy';
import { registerInteractable } from '@/core/interactables';
import { useJournal } from '@/core/journal';
import { pickUpWhistle } from '@/core/questActions';
import { whistleVisible } from '@/core/quests';
import { WHISTLE_SPOT } from './eggs';

/** The constable's lost whistle: only on the ground while his quest is active. */
export function Whistle() {
  const visible = whistleVisible(useJournal());
  useEffect(() => {
    if (!visible) return;
    return registerInteractable({
      id: 'quest-whistle',
      position: WHISTLE_SPOT,
      radius: 1.8,
      verb: t('quests.whistle.spotVerb'),
      label: t('quests.whistle.spot'),
      onInteract: pickUpWhistle,
    });
  }, [visible]);
  if (!visible) return null;
  return (
    <group position={[WHISTLE_SPOT[0], 0.06, WHISTLE_SPOT[2]]}>
      <mesh rotation={[Math.PI / 2, 0, 0.7]}>
        <capsuleGeometry args={[0.06, 0.16, 4, 8]} />
        <meshStandardMaterial
          color="#d9dde3"
          emissive="#fff2a8"
          emissiveIntensity={1.2}
          metalness={0.6}
        />
      </mesh>
      <pointLight color="#fff2a8" intensity={4} distance={4} position={[0, 0.6, 0]} />
    </group>
  );
}

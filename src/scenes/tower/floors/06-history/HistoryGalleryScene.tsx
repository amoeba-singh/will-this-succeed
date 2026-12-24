import { useEffect } from 'react';
import { registerInteractable } from '@/core/interactables';
import { t } from '@/core/copy';
import { ERAS, normalise } from '@/activities/history/engine';
import { openActivityById } from '@/ui/dialogs/activity';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { BENCHES, LIFT_X, PANELS, SIZE, TABLE } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';

/** One era panel: a dark frame with the era's illustrative shape built from glowing bars. */
function EraPanel({ index, x, colour }: { index: number; x: number; colour: string }) {
  const spark = normalise(ERAS[index]!.spark);
  const w = 4.4;
  const step = w / spark.length;
  return (
    <group position={[x, 2.6, -SIZE.depth / 2 + 0.2]}>
      <mesh>
        <boxGeometry args={[5, 3.2, 0.12]} />
        <meshStandardMaterial color="#0b1018" emissive="#121a2a" emissiveIntensity={0.8} />
      </mesh>
      {spark.map((v, i) => (
        <mesh
          key={i}
          position={[-w / 2 + step * (i + 0.5), -1.2 + (0.2 + v * 1.1) / 2 + 0.1, 0.08]}
        >
          <boxGeometry args={[step * 0.7, 0.2 + v * 1.1, 0.06]} />
          <meshStandardMaterial color="#111" emissive={colour} emissiveIntensity={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 1.3, 0.08]}>
        <boxGeometry args={[4.2, 0.08, 0.04]} />
        <meshStandardMaterial color="#111" emissive={colour} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

export default function HistoryGalleryScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'history-table',
        position: [TABLE.x, 0, TABLE.z + 1.3],
        radius: 3,
        verb: t('history.floor.verb'),
        label: t('history.floor.label'),
        onInteract: () => openActivityById('history'),
      }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#0c0a08']} />
      <pointLight position={[0, 5, -3]} intensity={42} distance={22} color="#ffe2b8" />
      <pointLight position={[-8, 4, 3]} intensity={22} distance={16} color="#ffc98a" />
      <Room size={SIZE} floorColor="#6a5f52" wallColor="#4a4238" ceilingColor="#2e2820" windows>
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>
        {PANELS.map(([x, colour], i) => (
          <EraPanel key={i} index={i} x={x} colour={colour} />
        ))}
        <mesh position={[TABLE.x, TABLE.h / 2, TABLE.z]}>
          <boxGeometry args={[TABLE.w, TABLE.h, TABLE.d]} />
          <meshStandardMaterial color="#4a3a2a" roughness={0.6} />
        </mesh>
        <mesh position={[TABLE.x, TABLE.h + 0.02, TABLE.z]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[TABLE.w - 0.4, 0.05, TABLE.d - 0.3]} />
          <meshStandardMaterial color="#1a1308" emissive="#efb65d" emissiveIntensity={0.55} />
        </mesh>
        {BENCHES.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.25, z]}>
            <boxGeometry args={[2, 0.5, 0.8]} />
            <meshStandardMaterial color="#5a4632" />
          </mesh>
        ))}
        <Pantry spot={PANTRY} />
      </Room>
    </>
  );
}

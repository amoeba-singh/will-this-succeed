import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { registerInteractable } from '@/core/interactables';
import { NpcLayer } from '@/core/npc/NpcLayer';
import { t } from '@/core/copy';
import { openActivityById } from '@/ui/dialogs/activity';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { COUNTER, LIFT_X, SIZE, SOFAS, TABLE, VENDING } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';
import { NPCS } from './npcs';

/** A little rising puff above the kettle. Moved through its ref each frame. */
function Steam({ position }: { position: [number, number, number] }) {
  const puff = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const m = puff.current;
    if (!m) return;
    const k = (clock.elapsedTime * 0.5) % 1;
    m.position.y = k * 0.7;
    m.scale.setScalar(0.6 + k * 0.8);
  });
  return (
    <group position={position}>
      <mesh ref={puff}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export default function ChaiLoungeScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'chai-table',
        position: [TABLE.x, 0, TABLE.z + 1.9],
        radius: 3,
        verb: t('lounge.floor.verb'),
        label: t('lounge.floor.label'),
        onInteract: () => openActivityById('lounge'),
      }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#0f0a07']} />
      <pointLight position={[0, 4.2, -1]} intensity={34} distance={18} color="#ffcf94" />
      <pointLight position={[-8, 3, -4]} intensity={20} distance={12} color="#ffb070" />
      <pointLight position={[9, 3, 2]} intensity={16} distance={12} color="#ffe0b0" />
      <Room size={SIZE} floorColor="#7a5c44" wallColor="#5c4636" ceilingColor="#38281e" windows>
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>

        {/* round memory table with a warm glowing top */}
        <mesh position={[TABLE.x, TABLE.h / 2, TABLE.z]}>
          <cylinderGeometry args={[TABLE.r, TABLE.r, TABLE.h, 28]} />
          <meshStandardMaterial color="#4a3222" />
        </mesh>
        <mesh position={[TABLE.x, TABLE.h + 0.02, TABLE.z]}>
          <cylinderGeometry args={[TABLE.r - 0.15, TABLE.r - 0.15, 0.03, 28]} />
          <meshStandardMaterial color="#2a1a0e" emissive="#efb65d" emissiveIntensity={0.5} />
        </mesh>

        {/* sofas */}
        {SOFAS.map(([x, z, w, d], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.3, 0]}>
              <boxGeometry args={[w, 0.6, d]} />
              <meshStandardMaterial color={i === 2 ? '#8a3b3b' : '#3b6b8a'} />
            </mesh>
            <mesh
              position={[
                x === 0 ? 0 : x < 0 ? -w / 2 + 0.1 : w / 2 - 0.1,
                0.75,
                x === 0 ? -d / 2 + 0.1 : 0,
              ]}
            >
              <boxGeometry args={x === 0 ? [w, 0.7, 0.2] : [0.2, 0.7, d]} />
              <meshStandardMaterial color={i === 2 ? '#7a3030' : '#2f5a77'} />
            </mesh>
          </group>
        ))}

        {/* chai counter with a kettle */}
        <mesh position={[COUNTER.x, COUNTER.h / 2, COUNTER.z]}>
          <boxGeometry args={[COUNTER.w, COUNTER.h, COUNTER.d]} />
          <meshStandardMaterial color="#5a3d28" />
        </mesh>
        <mesh position={[COUNTER.x - 1, COUNTER.h + 0.25, COUNTER.z]}>
          <cylinderGeometry args={[0.28, 0.34, 0.5, 16]} />
          <meshStandardMaterial color="#b9b9c2" metalness={0.7} roughness={0.35} />
        </mesh>
        <Steam position={[COUNTER.x - 1, COUNTER.h + 0.6, COUNTER.z]} />
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[COUNTER.x + 0.4 + i * 0.5, COUNTER.h + 0.12, COUNTER.z]}>
            <cylinderGeometry args={[0.12, 0.09, 0.22, 12]} />
            <meshStandardMaterial color="#e8d8c0" />
          </mesh>
        ))}

        {/* vending machine */}
        <mesh position={[VENDING.x, VENDING.h / 2, VENDING.z]}>
          <boxGeometry args={[VENDING.w, VENDING.h, VENDING.d]} />
          <meshStandardMaterial color="#2a2f4a" />
        </mesh>
        <mesh
          position={[VENDING.x - VENDING.w / 2 - 0.01, 1.35, VENDING.z]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <planeGeometry args={[0.8, 1.2]} />
          <meshStandardMaterial color="#111" emissive="#4cf0ff" emissiveIntensity={0.7} />
        </mesh>
        <Pantry spot={PANTRY} />
      </Room>
      <NpcLayer npcs={NPCS} />
    </>
  );
}

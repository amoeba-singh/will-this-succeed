import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { MeshStandardMaterial } from 'three';
import { Color } from 'three';
import { registerInteractable } from '@/core/interactables';
import { t } from '@/core/copy';
import memes from '@/data/memeCharts.json';
import { openActivityById } from '@/ui/dialogs/activity';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { CABINET, LIFT_X, MACHINES, SIZE } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';

const NEON = ['#ff4fa3', '#4cf0ff', '#efb65d', '#8cff7a', '#b07cf0'];

/** A neon strip whose colour slowly cycles. The colour is written through the material ref. */
function NeonStrip({
  position,
  size,
  phase,
}: {
  position: [number, number, number];
  size: [number, number, number];
  phase: number;
}) {
  const mat = useRef<MeshStandardMaterial>(null);
  const tmp = useMemo(() => new Color(), []);
  useFrame(({ clock }) => {
    const m = mat.current;
    if (!m) return;
    tmp.setHSL((((clock.elapsedTime * 0.08 + phase) % 1) + 1) % 1, 0.9, 0.55);
    m.emissive.copy(tmp);
  });
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial ref={mat} color="#111" emissive="#ff4fa3" emissiveIntensity={1.4} />
    </mesh>
  );
}

/** A framed meme chart on the right wall, drawn from the same numbers as the gallery. */
function MemeFrame({ index, position }: { index: number; position: [number, number, number] }) {
  const entry = memes[index]!;
  const max = Math.max(...entry.points);
  const w = 2.4;
  const step = w / entry.points.length;
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      <mesh>
        <boxGeometry args={[2.8, 1.8, 0.08]} />
        <meshStandardMaterial color="#0b1018" emissive="#141c2c" emissiveIntensity={0.7} />
      </mesh>
      {entry.points.map((v, i) => (
        <mesh key={i} position={[-w / 2 + step * (i + 0.5), -0.75 + (v / max) * 0.7, 0.06]}>
          <boxGeometry args={[step * 0.7, (v / max) * 1.4, 0.04]} />
          <meshStandardMaterial
            color="#111"
            emissive={NEON[index % NEON.length]}
            emissiveIntensity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function ChaosFloorScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'chaos-cabinet',
        position: [CABINET.x, 0, CABINET.z + 1.4],
        radius: 3,
        verb: t('chaos.floor.verb'),
        label: t('chaos.floor.label'),
        onInteract: () => openActivityById('chaos'),
      }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#0a0610']} />
      <pointLight position={[0, 5, -3]} intensity={55} distance={24} color="#ffc2e8" />
      <pointLight position={[-9, 3, 0]} intensity={34} distance={16} color="#4cf0ff" />
      <pointLight position={[8, 4, 2]} intensity={30} distance={16} color="#ffd9a0" />
      <Room size={SIZE} floorColor="#675c85" wallColor="#4a4470" ceilingColor="#2e2848" windows>
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>

        {/* neon strips on the back wall */}
        {[0, 1, 2, 3].map((i) => (
          <NeonStrip
            key={i}
            position={[(i - 1.5) * 5.5, 4.6 - (i % 2) * 0.5, -SIZE.depth / 2 + 0.2]}
            size={[4.4, 0.18, 0.1]}
            phase={i * 0.22}
          />
        ))}

        {/* the big central cabinet */}
        <mesh position={[CABINET.x, CABINET.h / 2, CABINET.z]}>
          <boxGeometry args={[CABINET.w, CABINET.h, CABINET.d]} />
          <meshStandardMaterial color="#2a1f3d" roughness={0.5} />
        </mesh>
        <mesh
          position={[CABINET.x, 1.7, CABINET.z + CABINET.d / 2 + 0.01]}
          rotation={[-0.12, 0, 0]}
        >
          <boxGeometry args={[2.4, 1.2, 0.05]} />
          <meshStandardMaterial color="#111" emissive="#ff4fa3" emissiveIntensity={0.8} />
        </mesh>
        <NeonStrip
          position={[CABINET.x, CABINET.h + 0.12, CABINET.z]}
          size={[CABINET.w, 0.14, 0.2]}
          phase={0.5}
        />

        {/* the row of smaller machines */}
        {MACHINES.map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 1.1, 0]}>
              <boxGeometry args={[1.4, 2.2, 1.4]} />
              <meshStandardMaterial color="#2a1f3d" />
            </mesh>
            <mesh position={[0.71, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.0, 0.8]} />
              <meshStandardMaterial
                color="#111"
                emissive={NEON[i % NEON.length]}
                emissiveIntensity={0.9}
              />
            </mesh>
          </group>
        ))}

        {/* meme charts along the right wall */}
        {[0, 1, 2, 3].map((i) => (
          <MemeFrame key={i} index={i} position={[SIZE.width / 2 - 0.15, 2.6, -6 + i * 3.6]} />
        ))}
        <Pantry spot={PANTRY} />
      </Room>
    </>
  );
}

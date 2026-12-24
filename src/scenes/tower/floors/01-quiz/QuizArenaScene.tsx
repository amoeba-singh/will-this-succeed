import { useEffect } from 'react';
import { registerInteractable } from '@/core/interactables';
import { t } from '@/core/copy';
import { openActivityById } from '@/ui/dialogs/activity';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { LIFT_X, PODIUM, SEATING, SIZE, STAGE } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';

const SPOT_COLOURS = ['#efb65d', '#4c8bf5', '#e4572e', '#3fa796'];

export default function QuizArenaScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'quiz-podium',
        position: [PODIUM.x, 0, PODIUM.z + 1],
        radius: 3,
        verb: t('quiz.floor.verb'),
        label: t('quiz.floor.label'),
        onInteract: () => openActivityById('quiz'),
      }),
    [],
  );

  return (
    <>
      <color attach="background" args={['#0a0d14']} />
      <pointLight position={[0, 4.5, -5]} intensity={40} distance={20} color="#ffd9a0" />
      <pointLight position={[-8, 4, 2]} intensity={22} distance={16} color="#8fb4ff" />
      <pointLight position={[8, 4, 2]} intensity={22} distance={16} color="#ff9f8a" />
      <Room size={SIZE} floorColor="#4a5568" wallColor="#39435a" ceilingColor="#222a3b">
        {/* lift on the front wall, turned to face the room */}
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>

        {/* stage, backdrop screen and neon frame */}
        <mesh position={[STAGE.x, STAGE.h / 2, STAGE.z]}>
          <boxGeometry args={[STAGE.w, STAGE.h, STAGE.d]} />
          <meshStandardMaterial color="#2c3445" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.72, STAGE.z + STAGE.d / 2]}>
          <boxGeometry args={[STAGE.w, 0.04, 0.12]} />
          <meshStandardMaterial color="#222" emissive="#efb65d" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, 3.2, -SIZE.depth / 2 + 0.15]}>
          <boxGeometry args={[16, 4.2, 0.2]} />
          <meshStandardMaterial color="#101827" emissive="#1c3a6b" emissiveIntensity={0.8} />
        </mesh>
        {SPOT_COLOURS.map((c, i) => (
          <mesh key={c} position={[-5.4 + i * 3.6, 4.6, -SIZE.depth / 2 + 0.3]}>
            <boxGeometry args={[2.6, 0.12, 0.12]} />
            <meshStandardMaterial color="#222" emissive={c} emissiveIntensity={1.6} />
          </mesh>
        ))}

        {/* host desk on the stage */}
        <mesh position={[0, 1.2, STAGE.z + 0.4]}>
          <boxGeometry args={[3.4, 1.0, 1.0]} />
          <meshStandardMaterial color="#3a2f4d" />
        </mesh>
        <mesh position={[0, 1.72, STAGE.z + 0.4]}>
          <boxGeometry args={[3.5, 0.08, 1.1]} />
          <meshStandardMaterial color="#efb65d" metalness={0.5} roughness={0.4} />
        </mesh>

        {/* contestant podium with glowing top */}
        <mesh position={[PODIUM.x, 0.55, PODIUM.z]}>
          <boxGeometry args={[1.6, 1.1, 1.0]} />
          <meshStandardMaterial color="#2f3b52" />
        </mesh>
        <mesh position={[PODIUM.x, 1.12, PODIUM.z]}>
          <boxGeometry args={[1.5, 0.05, 0.9]} />
          <meshStandardMaterial color="#222" emissive="#efb65d" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[PODIUM.x, 1.25, PODIUM.z]}>
          <cylinderGeometry args={[0.18, 0.22, 0.14, 16]} />
          <meshStandardMaterial color="#e4572e" emissive="#e4572e" emissiveIntensity={0.9} />
        </mesh>

        {/* audience gallery: tiered blocks with seat rows */}
        {SEATING.map(([x, z, w, d, h], i) => (
          <group key={i}>
            <mesh position={[x, h / 2, z]}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color="#2a1f3a" />
            </mesh>
            {Array.from({ length: 5 }, (_, k) => (
              <mesh key={k} position={[x, h + 0.25, z - d / 2 + 0.8 + k * ((d - 1.6) / 4)]}>
                <boxGeometry args={[w * 0.7, 0.5, 0.6]} />
                <meshStandardMaterial color={k % 2 ? '#8a3b4e' : '#3b6a8a'} />
              </mesh>
            ))}
          </group>
        ))}
        <Pantry spot={PANTRY} />
      </Room>
    </>
  );
}

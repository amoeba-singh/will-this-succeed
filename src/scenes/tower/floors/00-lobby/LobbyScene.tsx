import { useEffect } from 'react';
import { registerInteractable } from '@/core/interactables';
import { NpcLayer } from '@/core/npc/NpcLayer';
import { t } from '@/core/copy';
import { goToScene } from '@/core/sceneManager';
import { SkyRig } from '@/core/SkyRig';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { ANCHORS, KIOSK, LIFT_X, RECEPTION, SIZE } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';
import { useGameStore } from '@/core/store';
import { NPCS } from './npcs';

const DIRECTORY_COLORS = [
  '#efb65d',
  '#e4572e',
  '#3fa796',
  '#4c8bf5',
  '#b36bd1',
  '#e9d36a',
  '#d46a8a',
  '#7bc96f',
  '#f2f2f2',
];

function Plant({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[1.0, 0.8, 1.0]} />
        <meshStandardMaterial color="#5d564c" />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <icosahedronGeometry args={[0.75, 0]} />
        <meshStandardMaterial color="#2f7a46" flatShading />
      </mesh>
    </group>
  );
}

export default function LobbyScene() {
  const exit = ANCHORS.find((a) => a.id === 'exit')!;

  useEffect(
    () =>
      registerInteractable({
        id: 'lobby-kiosk',
        position: [KIOSK.x - 1.3, 0, KIOSK.z],
        radius: 2.2,
        verb: t('tower.lobby.kiosk.verb'),
        label: t('tower.lobby.kiosk.label'),
        onInteract: () => useGameStore.getState().setPassportOpen(true),
      }),
    [],
  );

  useEffect(
    () =>
      registerInteractable({
        id: 'lobby-exit',
        position: exit.position,
        radius: 2.6,
        verb: t('tower.exit.verb'),
        label: t('tower.exit.label'),
        onInteract: () => void goToScene('district', { spawn: 'tower-door' }),
      }),
    [exit],
  );

  return (
    <>
      <SkyRig fogNear={50} fogFar={180} stars />
      <Room size={SIZE} windows floorColor="#b9b2a6">
        {/* lift on the back wall */}
        <LiftDoor position={[LIFT_X, 0, -SIZE.depth / 2 + 0.06]} />

        {/* street door on the front wall: glass with a lit frame */}
        <group position={[0, 0, SIZE.depth / 2 - 0.05]}>
          <mesh position={[0, 1.4, 0]}>
            <boxGeometry args={[3.4, 2.9, 0.1]} />
            <meshStandardMaterial color="#8fc7da" transparent opacity={0.35} />
          </mesh>
          <mesh position={[0, 3.1, 0]}>
            <boxGeometry args={[3.8, 0.25, 0.14]} />
            <meshStandardMaterial color="#222" emissive="#7bc96f" emissiveIntensity={1.1} />
          </mesh>
        </group>

        {/* reception desk with a glowing front */}
        <group position={[RECEPTION.x, 0, RECEPTION.z]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[RECEPTION.w, 1.1, RECEPTION.d]} />
            <meshStandardMaterial color="#3a4452" />
          </mesh>
          <mesh position={[0, 1.12, 0]}>
            <boxGeometry args={[RECEPTION.w + 0.2, 0.08, RECEPTION.d + 0.2]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.5, RECEPTION.d / 2 + 0.02]}>
            <boxGeometry args={[RECEPTION.w * 0.8, 0.5, 0.04]} />
            <meshStandardMaterial color="#222" emissive="#efb65d" emissiveIntensity={0.9} />
          </mesh>
        </group>

        {/* passport kiosk on the east wall: opens the passport */}
        <group position={[KIOSK.x, 0, KIOSK.z]}>
          <mesh position={[0, KIOSK.h / 2, 0]}>
            <boxGeometry args={[KIOSK.w, KIOSK.h, KIOSK.d]} />
            <meshStandardMaterial color="#2a3140" />
          </mesh>
          <mesh position={[-KIOSK.w / 2 - 0.01, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[0.9, 0.7]} />
            <meshStandardMaterial color="#111" emissive="#efb65d" emissiveIntensity={0.9} />
          </mesh>
        </group>

        {/* directory wall: one lit panel per floor, bottom to top */}
        <group position={[-SIZE.width / 2 + 0.12, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[9, 3.2, 0.1]} />
            <meshStandardMaterial color="#1c232d" />
          </mesh>
          {DIRECTORY_COLORS.map((c, i) => (
            <mesh key={c} position={[-3.8 + i * 0.95, 2.2, 0.08]}>
              <boxGeometry args={[0.8, 2.6, 0.05]} />
              <meshStandardMaterial color="#222" emissive={c} emissiveIntensity={0.7} />
            </mesh>
          ))}
        </group>

        {/* seating and plants */}
        {[-8, 8].map((x) => (
          <mesh key={x} position={[x, 0.3, -4]}>
            <boxGeometry args={[3, 0.6, 1]} />
            <meshStandardMaterial color="#2c6c8f" />
          </mesh>
        ))}
        <Plant x={-9} z={4.5} />
        <Plant x={9} z={4.5} />
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8, 5]} />
          <meshStandardMaterial color="#8a3b2e" roughness={1} />
        </mesh>
        <Pantry spot={PANTRY} />
      </Room>
      <NpcLayer npcs={NPCS} />
    </>
  );
}

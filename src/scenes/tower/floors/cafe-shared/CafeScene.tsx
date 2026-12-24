import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { t } from '@/core/copy';
import { registerInteractable } from '@/core/interactables';
import { orderAt } from '@/core/questActions';
import { NpcLayer } from '@/core/npc/NpcLayer';
import { toast } from '@/ui/dialogs/toasts';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { Pantry } from '../../shell/Pantry';
import {
  CHAI_SIZE,
  COUNTER_SIZE,
  COUNTER_Z,
  LIFT_X,
  SIZE,
  TABLE_R,
  makeCafe,
  type Cafe,
  type CafeId,
} from './cafe';
import { Sign } from './Sign';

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

function FoodCounter({
  x,
  accent,
  food,
  name,
}: {
  x: number;
  accent: string;
  food: string[];
  name: string;
}) {
  return (
    <group position={[x, 0, COUNTER_Z]}>
      <mesh position={[0, COUNTER_SIZE.h / 2, 0]}>
        <boxGeometry args={[COUNTER_SIZE.w, COUNTER_SIZE.h, COUNTER_SIZE.d]} />
        <meshStandardMaterial color="#5a3d28" />
      </mesh>
      <mesh position={[0, COUNTER_SIZE.h + 0.03, 0]}>
        <boxGeometry args={[COUNTER_SIZE.w + 0.1, 0.06, COUNTER_SIZE.d + 0.1]} />
        <meshStandardMaterial color="#efe7d6" />
      </mesh>
      {/* trays of food */}
      {food.map((c, i) => (
        <group key={i} position={[-1.1 + i * 1.1, COUNTER_SIZE.h + 0.12, 0.05]}>
          <mesh>
            <boxGeometry args={[0.9, 0.12, 0.7]} />
            <meshStandardMaterial color="#b9bec6" metalness={0.6} roughness={0.4} />
          </mesh>
          {[-0.25, 0, 0.25].map((dx) => (
            <mesh key={dx} position={[dx, 0.14, 0]}>
              <sphereGeometry args={[0.11, 8, 6]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
        </group>
      ))}
      {/* sneeze guard */}
      <mesh position={[0, COUNTER_SIZE.h + 0.45, COUNTER_SIZE.d / 2 - 0.1]}>
        <boxGeometry args={[COUNTER_SIZE.w, 0.6, 0.03]} />
        <meshStandardMaterial color="#cfe8f2" transparent opacity={0.25} />
      </mesh>
      <mesh position={[0, 3.4, -COUNTER_SIZE.d / 2 - 0.55]}>
        <boxGeometry args={[COUNTER_SIZE.w, 0.12, 0.12]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <Sign text={name} colour={accent} width={3.4} position={[0, 2.9, -1.25]} />
    </group>
  );
}

function DiningTable({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[TABLE_R, TABLE_R, 0.06, 20]} />
        <meshStandardMaterial color="#f1e6cf" />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.72, 10]} />
        <meshStandardMaterial color="#4a3a2a" />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.15, 0.24, Math.sin(a) * 1.15]}>
            <cylinderGeometry args={[0.22, 0.22, 0.48, 10]} />
            <meshStandardMaterial color={i % 2 ? '#c0392b' : '#3b7dd8'} />
          </mesh>
        );
      })}
      <mesh position={[0.1, 0.78, 0.05]}>
        <cylinderGeometry args={[0.18, 0.18, 0.04, 14]} />
        <meshStandardMaterial color="#f8f8f8" />
      </mesh>
    </group>
  );
}

function ChaiPoint({ cafe, name }: { cafe: Cafe; name: string }) {
  const { x, z } = cafe.variant.chai;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, CHAI_SIZE.h / 2, 0]}>
        <boxGeometry args={[CHAI_SIZE.w, CHAI_SIZE.h, CHAI_SIZE.d]} />
        <meshStandardMaterial color="#8a4a2a" />
      </mesh>
      <mesh position={[0, CHAI_SIZE.h + 0.03, 0]}>
        <boxGeometry args={[CHAI_SIZE.w + 0.1, 0.06, CHAI_SIZE.d + 0.1]} />
        <meshStandardMaterial color="#efe7d6" />
      </mesh>
      {[-1.2, 0.2].map((dx) => (
        <mesh key={dx} position={[dx, CHAI_SIZE.h + 0.3, 0]}>
          <cylinderGeometry args={[0.3, 0.36, 0.55, 16]} />
          <meshStandardMaterial color="#b9b9c2" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <Steam position={[-1.2, CHAI_SIZE.h + 0.65, 0]} />
      <Steam position={[0.2, CHAI_SIZE.h + 0.65, 0]} />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[1.0 + i * 0.28, CHAI_SIZE.h + 0.13, 0]}>
          <cylinderGeometry args={[0.1, 0.075, 0.2, 10]} />
          <meshStandardMaterial color="#e8d8c0" />
        </mesh>
      ))}
      <Sign text={name} colour="#9c4a2a" width={3} position={[0, 2.6, 1.65]} rotationY={Math.PI} />
    </group>
  );
}

/** Both cafeterias: counters, dining area, chai point and the pantry, in their own palette. */
export function CafeScene({ id }: { id: CafeId }) {
  const cafe = makeCafe(id);
  const { variant } = cafe;

  useEffect(() => {
    const offs = [
      ...variant.counters.map((c) =>
        registerInteractable({
          id: `cafe-${c.key}`,
          position: [c.x, 0, COUNTER_Z + 1.9],
          radius: 2.2,
          verb: t(`cafe.${id}.counters.${c.key}.verb`),
          label: t(`cafe.${id}.counters.${c.key}.name`),
          onInteract: () => orderAt(c.key, t(`cafe.${id}.counters.${c.key}.lines`)),
        }),
      ),
      registerInteractable({
        id: 'cafe-chai',
        position: [variant.chai.x, 0, variant.chai.z - 1.9],
        radius: 2.4,
        verb: t(`cafe.${id}.chai.verb`),
        label: t(`cafe.${id}.chai.name`),
        onInteract: () => orderAt('chai', t(`cafe.${id}.chai.lines`)),
      }),
      registerInteractable({
        id: 'cafe-dining',
        position: [variant.tables[2]![0], 0, variant.tables[2]![1] + 2.3],
        radius: 2.6,
        verb: t('cafe.dining.verb'),
        label: t('cafe.dining.label'),
        onInteract: () => toast(t(`cafe.${id}.dining.lines`)),
      }),
    ];
    return () => offs.forEach((off) => off());
  }, [id, variant]);

  return (
    <>
      <color attach="background" args={['#120d08']} />
      <pointLight position={[0, 4.2, 0]} intensity={40} distance={22} color="#fff1d6" />
      <pointLight
        position={[-9, 3.5, -5]}
        intensity={22}
        distance={14}
        color={variant.palette.accent}
      />
      <pointLight position={[9, 3.5, -5]} intensity={22} distance={14} color="#ffe0b0" />
      <Room
        size={SIZE}
        floorColor={variant.palette.floor}
        wallColor={variant.palette.wall}
        ceilingColor={variant.palette.ceiling}
        windows
      >
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>

        {variant.counters.map((c) => (
          <FoodCounter
            key={c.key}
            x={c.x}
            accent={c.accent}
            food={c.food}
            name={t(`cafe.${id}.counters.${c.key}.name`)}
          />
        ))}
        {variant.tables.map(([x, z]) => (
          <DiningTable key={`${x},${z}`} x={x} z={z} />
        ))}
        <ChaiPoint cafe={cafe} name={t(`cafe.${id}.chai.name`)} />
        <Pantry spot={cafe.pantry} />
      </Room>
      <NpcLayer npcs={cafe.npcs} />
    </>
  );
}

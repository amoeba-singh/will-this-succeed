import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import type { Group } from 'three';
import type { Vec3 } from '@/contracts';
import { Avatar, type AvatarAnimation } from '@/scenes/avatar/Avatar';
import { t } from '../copy';
import { registerInteractable } from '../interactables';
import { useGameStore } from '../store';
import { initNpc, stepNpc, type NpcDef } from './npc';
import { isTalkingTo, startTalk } from './npcUi';

/** Renders a scene's NPCs. Each one walks its route, faces nearby players and can be talked to (E). */
export function NpcLayer({
  npcs,
  outdoor = false,
}: {
  npcs: readonly NpcDef[];
  /** Outdoor NPCs open an umbrella when it rains. */
  outdoor?: boolean;
}) {
  return (
    <>
      {npcs.map((n) => (
        <NpcActor key={n.id} def={n} outdoor={outdoor} />
      ))}
    </>
  );
}

const UMBRELLAS = ['#e84a8a', '#3b7dd8', '#f4a62a', '#3bb273', '#8e5bd9'];

/** A simple umbrella held over the head. Two small meshes, only mounted while it rains. */
function Umbrella({ colour }: { colour: string }) {
  return (
    <group position={[0.18, 0, 0]}>
      <mesh position={[0, 1.95, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.2, 5]} />
        <meshStandardMaterial color="#333" />
      </mesh>
      <mesh position={[0, 2.62, 0]}>
        <coneGeometry args={[0.8, 0.3, 12, 1, true]} />
        <meshStandardMaterial color={colour} side={2} />
      </mesh>
    </group>
  );
}

function NpcActor({ def, outdoor }: { def: NpcDef; outdoor: boolean }) {
  const raining = useGameStore((s) => s.raining);
  const colour =
    UMBRELLAS[Math.abs([...def.id].reduce((a, c) => a + c.charCodeAt(0), 0)) % UMBRELLAS.length]!;
  const group = useRef<Group>(null);
  const state = useRef(initNpc(def));
  const spot = useRef<Vec3>([def.home[0], 0, def.home[1]]);
  const [animation, setAnimation] = useState<AvatarAnimation>('idle');
  const shown = useRef<AvatarAnimation>('idle');

  useEffect(
    () =>
      registerInteractable({
        id: `npc-${def.id}`,
        position: spot.current,
        radius: 2.8,
        verb: t('npc.ui.verb'),
        label: t(`npc.${def.id}.name`),
        onInteract: () => startTalk(def.id),
      }),
    [def.id],
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const p = useGameStore.getState().position;
    const talking = isTalkingTo(def.id);
    const s = stepNpc(state.current, def, dt, [p[0], p[2]], talking);
    state.current = s;
    spot.current[0] = s.x;
    spot.current[2] = s.z;
    if (group.current) {
      group.current.position.set(s.x, 0, s.z);
      group.current.rotation.y = s.yaw;
    }
    const next: AvatarAnimation = talking ? 'wave' : s.moving ? (def.run ? 'run' : 'walk') : 'idle';
    if (next !== shown.current) {
      shown.current = next;
      setAnimation(next);
    }
  });

  return (
    <group ref={group} position={[def.home[0], 0, def.home[1]]} rotation={[0, def.yaw, 0]}>
      <Avatar config={def.avatar} animation={animation} />
      {outdoor && raining && <Umbrella colour={colour} />}
    </group>
  );
}

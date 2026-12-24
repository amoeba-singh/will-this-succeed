import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { BufferAttribute, Group, LineBasicMaterial } from 'three';
import { rng } from '@/activities/charts/toolkit';
import { useGameStore } from './store';
import { DROPS, seedDrops, stepDrops, toSegments } from './rain';

/** Falling rain around the camera. Renders nothing unless the world is raining. */
export function Rain() {
  const raining = useGameStore((s) => s.raining);
  return raining ? <RainDrops /> : null;
}

function RainDrops() {
  const group = useRef<Group>(null);
  const attr = useRef<BufferAttribute>(null);
  const material = useRef<LineBasicMaterial>(null);
  const drops = useMemo(() => seedDrops(DROPS, rng(77)), []);
  const segments = useMemo(() => new Float32Array(DROPS * 6), []);

  useEffect(() => {
    toSegments(drops, segments);
    if (attr.current) attr.current.needsUpdate = true;
  }, [drops, segments]);

  useFrame((state, rawDelta) => {
    stepDrops(drops, Math.min(0.05, rawDelta));
    toSegments(drops, segments);
    if (attr.current) attr.current.needsUpdate = true;
    const g = group.current;
    if (g)
      g.position.set(state.camera.position.x, state.camera.position.y - 4, state.camera.position.z);
  });

  return (
    <group ref={group}>
      <lineSegments frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute ref={attr} attach="attributes-position" args={[segments, 3]} />
        </bufferGeometry>
        <lineBasicMaterial ref={material} color="#9fb8d6" transparent opacity={0.45} />
      </lineSegments>
    </group>
  );
}

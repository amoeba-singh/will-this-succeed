import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { MeshStandardMaterial } from 'three';
import { getWorldHours } from '@/core/clock';
import { glowFactor } from '@/core/sky';
import { makeBuildingGeometry, makeWindowTexture } from '@/scenes/landing/buildingKit';
import { makeSkyline } from '@/scenes/landing/skyline';

/** The landing skyline, reused as a distant backdrop so the tower is visible from the platform. */
export function CityBackdrop({ seed = 7 }: { seed?: number }) {
  const buildings = useMemo(() => makeSkyline(seed), [seed]);
  const texture = useMemo(() => makeWindowTexture(), []);
  const geometries = useMemo(() => buildings.map(makeBuildingGeometry), [buildings]);
  const materials = useRef<MeshStandardMaterial[]>([]);

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose());
      texture.dispose();
    },
    [geometries, texture],
  );

  useFrame(() => {
    const glow = glowFactor(getWorldHours());
    for (const [i, m] of materials.current.entries()) {
      m.emissiveIntensity = buildings[i]?.tower ? 0.25 + 1.5 * glow : 0.1 + 1.1 * glow;
    }
  });

  return (
    <group>
      {buildings.map((b, i) => (
        <mesh key={i} geometry={geometries[i]} position={[b.x, 0, b.z]}>
          <meshStandardMaterial
            ref={(m) => {
              if (m) materials.current[i] = m;
            }}
            color={b.tower ? '#0e2a33' : '#141c26'}
            roughness={b.tower ? 0.25 : 0.9}
            metalness={b.tower ? 0.6 : 0}
            emissive={b.tower ? '#bff4f8' : '#ffffff'}
            emissiveMap={texture}
            emissiveIntensity={0}
          />
        </mesh>
      ))}
    </group>
  );
}

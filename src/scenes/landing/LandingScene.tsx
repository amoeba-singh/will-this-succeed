import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  type AmbientLight,
  type Color,
  type DirectionalLight,
  type Fog,
  type Mesh,
  type MeshStandardMaterial,
  type PointsMaterial,
} from 'three';
import { getWorldHours } from '@/core/clock';
import { glowFactor, skyRgbAt, type Rgb } from '@/core/sky';
import { makeBuildingGeometry, makeWindowTexture } from './buildingKit';
import { TOWER, makeSkyline, seededRandom } from './skyline';

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function Stars() {
  const material = useRef<PointsMaterial>(null);
  const positions = useMemo(() => {
    const rand = seededRandom(42);
    const arr = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = 0.12 + rand() * 1.1; // above the horizon
      const radius = 110;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      arr[i * 3 + 1] = Math.cos(phi) * radius * 0.7 + 12;
      arr[i * 3 + 2] = -Math.abs(Math.sin(phi) * Math.sin(theta)) * radius - 10;
    }
    return arr;
  }, []);

  useFrame(() => {
    if (material.current)
      material.current.opacity = Math.max(0, glowFactor(getWorldHours()) - 0.2) * 1.25;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        color="#f5dbab"
        size={0.35}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        fog={false}
      />
    </points>
  );
}

/** Night skyline backdrop. Sky, windows and stars follow the world clock. */
export default function LandingScene() {
  const buildings = useMemo(() => makeSkyline(7), []);
  const texture = useMemo(() => makeWindowTexture(), []);
  const reduced = useMemo(() => prefersReducedMotion(), []);

  const geometries = useMemo(() => buildings.map(makeBuildingGeometry), [buildings]);

  // Everything the frame loop changes is held in refs (the react-three-fiber pattern), never
  // mutated through memoised values.
  const ambient = useRef<AmbientLight>(null);
  const moon = useRef<DirectionalLight>(null);
  const beacon = useRef<Mesh>(null);
  const background = useRef<Color>(null);
  const fog = useRef<Fog>(null);
  const rgb = useRef<Rgb>([0, 0, 0]);
  const buildingMaterials = useRef<MeshStandardMaterial[]>([]);

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose());
      texture.dispose();
    },
    [geometries, texture],
  );

  useFrame((state) => {
    const hours = getWorldHours();
    const glow = glowFactor(hours);
    const sky = skyRgbAt(hours, rgb.current);
    background.current?.setRGB(sky[0], sky[1], sky[2]);
    fog.current?.color.setRGB(sky[0], sky[1], sky[2]);

    for (const [i, material] of buildingMaterials.current.entries()) {
      const isTower = buildings[i]?.tower;
      material.emissiveIntensity = isTower ? 0.25 + 1.5 * glow : 0.1 + 1.1 * glow;
    }
    if (ambient.current) ambient.current.intensity = 0.25 + 0.75 * (1 - glow);
    if (moon.current) moon.current.intensity = 0.15 + 1.1 * (1 - glow);
    if (beacon.current) {
      const blink = Math.sin(state.clock.elapsedTime * 2.4) > 0.2 ? 1 : 0.15;
      (beacon.current.material as MeshStandardMaterial).emissiveIntensity =
        0.4 + 2.2 * blink * (0.35 + 0.65 * glow);
    }

    const t = reduced ? 0 : state.clock.elapsedTime;
    // Far and a little high, so the whole skyline and the tower's silhouette read as one picture.
    state.camera.position.set(-4 + Math.sin(t * 0.05) * 7, 7 + Math.sin(t * 0.08) * 0.4, 40);
    state.camera.lookAt(6, 17, -20);
  });

  return (
    <>
      <color ref={background} attach="background" args={['#0a1018']} />
      <fog ref={fog} attach="fog" args={['#0a1018', 50, 170]} />
      <ambientLight ref={ambient} color="#9bb3d6" intensity={0.5} />
      <directionalLight ref={moon} color="#b9c9ff" position={[-20, 40, 10]} intensity={0.5} />

      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -50]}>
        <planeGeometry args={[500, 240]} />
        <meshStandardMaterial color="#0b1117" roughness={1} />
      </mesh>

      {buildings.map((b, i) => (
        <mesh key={i} geometry={geometries[i]} position={[b.x, 0, b.z]}>
          <meshStandardMaterial
            ref={(m) => {
              if (m) buildingMaterials.current[i] = m;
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

      {/* tower beacon and a thin crown */}
      <mesh position={[TOWER.x, TOWER.h + 1.2, TOWER.z]}>
        <boxGeometry args={[0.18, 2.4, 0.18]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh ref={beacon} position={[TOWER.x, TOWER.h + 2.5, TOWER.z]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshStandardMaterial color="#ff4d3a" emissive="#ff4d3a" emissiveIntensity={1} />
      </mesh>

      <Stars />
    </>
  );
}

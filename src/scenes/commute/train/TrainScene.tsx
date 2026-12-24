import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Group, MeshStandardMaterial } from 'three';
import { getWorldHours } from '@/core/clock';
import { glowFactor } from '@/core/sky';
import { SkyRig } from '@/core/SkyRig';
import { useGameStore } from '@/core/store';
import { Avatar } from '@/scenes/avatar/Avatar';
import { makeBuildingGeometry, makeWindowTexture } from '@/scenes/landing/buildingKit';
import { seededRandom, type Building } from '@/scenes/landing/skyline';
import { findStation, rideSeconds } from '@/scenes/stationPicker/stationData';
import { buildRoute } from '../route';
import { advanceRide, startRide, stopRide } from '../rideClock';

const LOOP = 120; // metres of scenery before it repeats
const TOP_SPEED = 22; // metres per second at full speed

const reduced = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Invented buildings and lamp posts on both sides of the track, for one repeat of the loop. */
function makeScenery(): Building[] {
  const rand = seededRandom(99);
  const out: Building[] = [];
  for (const [xMin, xMax, hMin, hMax] of [
    [9, 16, 5, 16],
    [20, 34, 12, 34],
  ] as const) {
    let z = -LOOP / 2;
    while (z < LOOP / 2) {
      const w = 3 + rand() * 4;
      const d = 3 + rand() * 4;
      out.push({
        x: xMin + rand() * (xMax - xMin),
        z: z + d / 2,
        w,
        d,
        h: hMin + rand() * (hMax - hMin),
        uOffset: rand(),
        vOffset: rand(),
        tower: false,
      });
      z += d + 0.8 + rand() * 2.2;
    }
  }
  return out;
}

/** A carriage interior with a window onto a scrolling, invented Mumbai. */
export default function TrainScene() {
  const avatar = useGameStore((s) => s.avatar);
  const homeId = useGameStore((s) => s.homeStation);

  const station = useMemo(
    () => findStation(homeId) ?? findStation('western-borivali') ?? undefined,
    [homeId],
  );
  const route = useMemo(() => (station ? buildRoute(station) : undefined), [station]);
  const buildings = useMemo(() => makeScenery(), []);
  const texture = useMemo(() => makeWindowTexture(), []);
  const geometries = useMemo(() => buildings.map(makeBuildingGeometry), [buildings]);
  const materials = useRef<MeshStandardMaterial[]>([]);
  const scenery = useRef<Group>(null);
  const distance = useRef(0);
  const motion = useRef(!reduced());

  useEffect(() => {
    if (!station || !route) return;
    startRide(rideSeconds(station), route.stops.length);
    return () => stopRide();
  }, [station, route]);

  useEffect(
    () => () => {
      geometries.forEach((g) => g.dispose());
      texture.dispose();
    },
    [geometries, texture],
  );

  useFrame((state, delta) => {
    const status = advanceRide(delta);
    const glow = glowFactor(getWorldHours());
    for (const m of materials.current) m.emissiveIntensity = 0.1 + 1.1 * glow;

    distance.current += status.speed * TOP_SPEED * Math.min(0.25, delta);
    if (scenery.current) scenery.current.position.z = distance.current % LOOP;

    const t = state.clock.elapsedTime;
    const shake = motion.current ? status.speed : 0;
    state.camera.position.set(
      -2.3 + Math.sin(t * 1.3) * 0.02 * shake,
      1.5 + Math.sin(t * 17) * 0.006 * shake,
      2.9,
    );
    state.camera.lookAt(1.0, 1.3, -0.4);
  });

  const copies = [0, -LOOP];
  const seatZ = [-2.3, 0, 2.3];

  return (
    <>
      <SkyRig fogNear={30} fogFar={110} />
      <ambientLight intensity={0.35} color="#ffe9c4" />
      <pointLight position={[0, 2.2, 0]} intensity={9} distance={9} color="#fff4d6" />

      {/* scenery outside the window (+x side), scrolling along z */}
      <group ref={scenery}>
        {copies.map((offset) => (
          <group key={offset} position={[0, -0.5, offset]}>
            {buildings.map((b, i) => (
              <mesh key={i} geometry={geometries[i]} position={[b.x, 0, b.z]}>
                <meshStandardMaterial
                  ref={(m) => {
                    if (m) materials.current[i + (offset === 0 ? 0 : buildings.length)] = m;
                  }}
                  color="#161e29"
                  roughness={0.9}
                  emissive="#ffffff"
                  emissiveMap={texture}
                  emissiveIntensity={0}
                />
              </mesh>
            ))}
            {/* lamp posts beside the track */}
            {Array.from({ length: 12 }, (_, k) => (
              <mesh key={k} position={[4.5, 2, -LOOP / 2 + k * (LOOP / 12)]}>
                <boxGeometry args={[0.12, 4, 0.12]} />
                <meshStandardMaterial color="#222a35" />
              </mesh>
            ))}
          </group>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, -0.55, 0]}>
          <planeGeometry args={[60, LOOP * 3]} />
          <meshStandardMaterial color="#10161d" roughness={1} />
        </mesh>
      </group>

      {/* carriage: floor, roof, end walls */}
      <mesh position={[-0.55, -0.05, 0]}>
        <boxGeometry args={[4.6, 0.1, 9]} />
        <meshStandardMaterial color="#59606b" roughness={0.8} />
      </mesh>
      <mesh position={[-0.55, 2.5, 0]}>
        <boxGeometry args={[4.6, 0.1, 9]} />
        <meshStandardMaterial color="#d9dee6" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-0.55, 1.25, s * 4.5]}>
          <boxGeometry args={[4.6, 2.5, 0.1]} />
          <meshStandardMaterial color="#aeb7c2" />
        </mesh>
      ))}
      {/* inner wall (-x side) */}
      <mesh position={[-2.85, 1.25, 0]}>
        <boxGeometry args={[0.1, 2.5, 9]} />
        <meshStandardMaterial color="#b8c1cc" />
      </mesh>
      {/* window wall (+x side) built around a big opening, y 0.8 to 2.1 */}
      <mesh position={[1.7, 0.4, 0]}>
        <boxGeometry args={[0.1, 0.8, 9]} />
        <meshStandardMaterial color="#aeb7c2" />
      </mesh>
      <mesh position={[1.7, 2.3, 0]}>
        <boxGeometry args={[0.1, 0.4, 9]} />
        <meshStandardMaterial color="#aeb7c2" />
      </mesh>
      {[-3.6, -1.15, 1.15, 3.6].map((z) => (
        <mesh key={z} position={[1.7, 1.45, z]}>
          <boxGeometry args={[0.1, 1.3, z === -3.6 || z === 3.6 ? 1.8 : 0.5]} />
          <meshStandardMaterial color="#aeb7c2" />
        </mesh>
      ))}
      {/* bench under the window, ceiling lights, handrail */}
      {seatZ.map((z) => (
        <mesh key={z} position={[1.3, 0.42, z]}>
          <boxGeometry args={[0.7, 0.12, 2]} />
          <meshStandardMaterial color="#c5412e" />
        </mesh>
      ))}
      {[-3, 0, 3].map((z) => (
        <mesh key={z} position={[0, 2.43, z]}>
          <boxGeometry args={[0.5, 0.04, 1.6]} />
          <meshStandardMaterial color="#fff6dd" emissive="#fff6dd" emissiveIntensity={1.4} />
        </mesh>
      ))}
      <mesh position={[0, 2.3, 0]}>
        <boxGeometry args={[0.05, 0.05, 8.6]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0.2, 1.2, -0.3]}>
        <cylinderGeometry args={[0.025, 0.025, 2.4, 8]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* the visitor holds the pole, looking out of the window */}
      <group position={[-0.1, 0, -0.5]} rotation={[0, Math.PI * 0.42, 0]}>
        <Avatar config={avatar} animation="idle" />
      </group>
    </>
  );
}

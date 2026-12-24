import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';
import { SkyRig } from '@/core/SkyRig';
import { useGameStore } from '@/core/store';
import { Avatar } from '@/scenes/avatar/Avatar';
import { CityBackdrop } from '../CityBackdrop';
import { TRAIN_ARRIVE_SECONDS } from './timing';

const TRAIN_START_X = 46;
const DOOR_X = 1.6;
const CARRIAGES = 3;
const CARRIAGE_LEN = 10.4;

const reduced = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** An invented suburban platform: a train pulls in, the doors slide open. */
export default function PlatformScene() {
  const avatar = useGameStore((s) => s.avatar);
  const train = useRef<Group>(null);
  const doorL = useRef<Group>(null);
  const doorR = useRef<Group>(null);
  const start = useRef<number | null>(null);
  const skip = useRef(reduced());

  useFrame((state) => {
    start.current ??= state.clock.elapsedTime;
    const t = skip.current ? TRAIN_ARRIVE_SECONDS + 2 : state.clock.elapsedTime - start.current;
    const k = Math.min(1, t / TRAIN_ARRIVE_SECONDS);
    const eased = 1 - Math.pow(1 - k, 3);
    if (train.current) train.current.position.x = TRAIN_START_X * (1 - eased);
    const open = Math.min(1, Math.max(0, (t - TRAIN_ARRIVE_SECONDS) / 0.9));
    if (doorL.current) doorL.current.position.x = -0.55 * open;
    if (doorR.current) doorR.current.position.x = 0.55 * open;
    const sway = skip.current ? 0 : Math.sin(state.clock.elapsedTime * 0.12) * 0.6;
    state.camera.position.set(-3.5 + sway, 1.75, 6.8);
    state.camera.lookAt(1.2, 1.5, -2);
  });

  const pillars = [-18, -12, -6, 0, 6, 12, 18];

  return (
    <>
      <SkyRig fogNear={35} fogFar={150} />
      <CityBackdrop seed={11} />

      {/* ground and platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, -20]}>
        <planeGeometry args={[400, 120]} />
        <meshStandardMaterial color="#0d1218" roughness={1} />
      </mesh>
      <mesh position={[0, -0.6, 3]}>
        <boxGeometry args={[60, 1.2, 7]} />
        <meshStandardMaterial color="#3a424f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.005, -0.28]}>
        <boxGeometry args={[60, 0.01, 0.35]} />
        <meshStandardMaterial color="#efb65d" emissive="#efb65d" emissiveIntensity={0.25} />
      </mesh>

      {/* rails and sleepers */}
      {[-2.2, -3.8].map((z) => (
        <mesh key={z} position={[0, -1.05, z]}>
          <boxGeometry args={[80, 0.1, 0.12]} />
          <meshStandardMaterial color="#8a919c" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: 40 }, (_, i) => (
        <mesh key={i} position={[-39 + i * 2, -1.12, -3]}>
          <boxGeometry args={[0.4, 0.08, 2.4]} />
          <meshStandardMaterial color="#2a2118" roughness={1} />
        </mesh>
      ))}

      {/* canopy, pillars, lamps, benches */}
      <mesh position={[0, 4.6, 2.5]}>
        <boxGeometry args={[60, 0.2, 5.2]} />
        <meshStandardMaterial color="#2a3340" roughness={0.8} />
      </mesh>
      {pillars.map((x) => (
        <group key={x} position={[x, 0, 4.7]}>
          <mesh position={[0, 2.3, 0]}>
            <boxGeometry args={[0.26, 4.6, 0.26]} />
            <meshStandardMaterial color="#48525f" roughness={0.7} />
          </mesh>
          <mesh position={[0, 4.4, -0.9]}>
            <boxGeometry args={[0.9, 0.08, 0.3]} />
            <meshStandardMaterial color="#fff2cc" emissive="#ffe3a0" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}
      {[-9, 10].map((x) => (
        <group key={x} position={[x, 0, 3.8]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[2.2, 0.1, 0.6]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
          <mesh position={[0, 0.9, 0.3]}>
            <boxGeometry args={[2.2, 0.5, 0.08]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
        </group>
      ))}
      <pointLight position={[-2, 4, 3]} intensity={14} distance={16} color="#ffe0a8" />
      <pointLight position={[8, 4, 3]} intensity={10} distance={16} color="#ffe0a8" />

      {/* the train */}
      <group ref={train} position={[TRAIN_START_X, 0, 0]}>
        {Array.from({ length: CARRIAGES }, (_, c) => {
          const cx = (c - 1) * (CARRIAGE_LEN + 0.3);
          return (
            <group key={c} position={[cx, 0, -3]}>
              <mesh position={[0, 1.7, 0]}>
                <boxGeometry args={[CARRIAGE_LEN, 3.2, 3]} />
                <meshStandardMaterial color="#d9dee6" roughness={0.55} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0.65, 1.52]}>
                <boxGeometry args={[CARRIAGE_LEN, 0.5, 0.02]} />
                <meshStandardMaterial color="#2c6c8f" />
              </mesh>
              {[-4, -2.5, -1, 4].map((wx) => (
                <mesh key={wx} position={[wx, 2.3, 1.52]}>
                  <boxGeometry args={[1.2, 1.0, 0.02]} />
                  <meshStandardMaterial
                    color="#223244"
                    emissive="#ffe3a0"
                    emissiveIntensity={0.35}
                  />
                </mesh>
              ))}
            </group>
          );
        })}
        {/* the doors the avatar will use sit at DOOR_X on the middle carriage */}
        <group position={[DOOR_X - 0.0, 0, -1.47]}>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[1.3, 2.3, 0.04]} />
            <meshStandardMaterial color="#1b2430" emissive="#ffe3a0" emissiveIntensity={0.6} />
          </mesh>
          <group ref={doorL} position={[0, 1.2, 0.03]}>
            <mesh position={[-0.325, 0, 0]}>
              <boxGeometry args={[0.65, 2.3, 0.05]} />
              <meshStandardMaterial color="#2c6c8f" />
            </mesh>
          </group>
          <group ref={doorR} position={[0, 1.2, 0.03]}>
            <mesh position={[0.325, 0, 0]}>
              <boxGeometry args={[0.65, 2.3, 0.05]} />
              <meshStandardMaterial color="#2c6c8f" />
            </mesh>
          </group>
        </group>
      </group>

      {/* the visitor, waiting at the door spot */}
      <group position={[DOOR_X - 1.0, 0, 1.3]} rotation={[0, Math.PI * 0.85, 0]}>
        <Avatar config={avatar} animation="idle" />
      </group>
    </>
  );
}

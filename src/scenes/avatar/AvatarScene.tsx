import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Color, Group } from 'three';
import { getWorldHours } from '@/core/clock';
import { useGameStore } from '@/core/store';
import { Avatar } from './Avatar';

const BARS = Array.from({ length: 15 }, (_, i) => ({
  x: -9 + i * 1.3,
  h: 1.2 + ((i * 7) % 5) * 0.9,
  up: i % 3 !== 1,
}));

/** Dressing-room stage: a podium with a slowly turning avatar. Drag to spin. */
export default function AvatarScene() {
  const avatar = useGameStore((s) => s.avatar);
  const spin = useRef<Group>(null);
  const bg = useRef<Color>(null);
  const drag = useRef({ down: false, x: 0, velocity: 0, idle: 0 });
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const el = gl.domElement;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.down = true;
      d.x = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (!d.down) return;
      d.velocity = (e.clientX - d.x) * 0.012;
      d.x = e.clientX;
      d.idle = 0;
    };
    const up = () => {
      d.down = false;
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const d = drag.current;
    if (spin.current) {
      if (d.down) {
        spin.current.rotation.y += d.velocity;
        d.velocity = 0;
      } else {
        d.idle += delta;
        spin.current.rotation.y += d.idle > 1.5 ? delta * 0.5 : d.velocity;
        d.velocity *= 0.9;
      }
    }
    // The room is lit warm at night and cooler by day, following the world clock.
    const hours = getWorldHours();
    const day = Math.max(0, Math.sin(((hours - 6) / 24) * Math.PI * 2));
    bg.current?.setRGB(0.05 + day * 0.03, 0.07 + day * 0.04, 0.11 + day * 0.06);
    state.camera.position.set(0, 1.35, 5.2);
    state.camera.lookAt(-0.2, 1.05, 0);
  });

  return (
    <>
      <color ref={bg} attach="background" args={[0.06, 0.08, 0.12]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#ffe6bf" />
      <directionalLight position={[-4, 3, -3]} intensity={0.7} color="#7fb2ff" />
      <pointLight position={[1.4, 0.4, 1.6]} intensity={6} color="#efb65d" distance={6} />

      {/* backdrop: decorative chart bars */}
      {BARS.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 0.2, -4.5 - (i % 2)]}>
          <boxGeometry args={[0.7, b.h, 0.4]} />
          <meshStandardMaterial
            color={b.up ? '#2e7d6b' : '#8c3b3b'}
            emissive={b.up ? '#1d5a4c' : '#5a2323'}
            emissiveIntensity={0.3}
            flatShading
          />
        </mesh>
      ))}

      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[1.35, 1.5, 0.3, 32]} />
        <meshStandardMaterial color="#1c2430" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 0.02, 32]} />
        <meshStandardMaterial color="#efb65d" emissive="#efb65d" emissiveIntensity={0.4} />
      </mesh>

      <group position={[0.9, 0, 0]}>
        <group ref={spin} rotation={[0, -0.4, 0]} scale={1.35}>
          <Avatar config={avatar} animation="idle" />
        </group>
      </group>
    </>
  );
}

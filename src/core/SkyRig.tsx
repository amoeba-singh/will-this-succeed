import { easeWet, wetFog, wetLight } from './rain';
import { useGameStore } from './store';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { AmbientLight, Color, DirectionalLight, Fog, PointsMaterial } from 'three';
import { getWorldHours } from './clock';
import { Rain } from './RainLayer';
import { glowFactor, moonState, skyRgbAt, sunColorAt, sunState, type Rgb } from './sky';

interface SkyRigProps {
  fogNear?: number;
  fogFar?: number;
  /** Draw a star field that fades in at night. Needs a camera that can see the sky. */
  stars?: boolean;
}

function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Day/night rig (A-03): sky colour, fog, ambient light, a sun by day and a moon by night, and
 * optional stars, all driven by the world clock. Drop it into any outdoor scene. Scenes that want
 * lit windows or lamps read `glowFactor(getWorldHours())` themselves.
 */
export function SkyRig({ fogNear = 40, fogFar = 160, stars = false }: SkyRigProps) {
  const background = useRef<Color>(null);
  const fog = useRef<Fog>(null);
  const ambient = useRef<AmbientLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const moon = useRef<DirectionalLight>(null);
  const starMaterial = useRef<PointsMaterial>(null);
  const wet = useRef(0);
  const rgb = useRef<Rgb>([0, 0, 0]);
  const sunRgb = useRef<Rgb>([1, 1, 1]);

  const starPositions = useMemo(() => {
    const rand = mulberry(2026);
    const arr = new Float32Array(400 * 3);
    for (let i = 0; i < 400; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = 0.1 + rand() * 1.2;
      arr[i * 3] = Math.sin(phi) * Math.cos(theta) * 150;
      arr[i * 3 + 1] = Math.cos(phi) * 150;
      arr[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * 150;
    }
    return arr;
  }, []);

  useFrame((state, dt) => {
    wet.current = easeWet(wet.current, useGameStore.getState().raining, Math.min(dt, 0.1));
    const w = wet.current;
    const light = wetLight(w);
    const hours = getWorldHours();
    const night = glowFactor(hours);
    const sky = skyRgbAt(hours, rgb.current);
    // Monsoon: greyer sky, closer fog.
    const grey = ((sky[0] + sky[1] + sky[2]) / 3) * 0.9;
    const r = sky[0] + (grey - sky[0]) * 0.55 * w;
    const gc = sky[1] + (grey - sky[1]) * 0.55 * w;
    const b = sky[2] + (grey - sky[2]) * 0.55 * w;
    background.current?.setRGB(r, gc, b);
    if (fog.current) {
      fog.current.color.setRGB(r, gc, b);
      [fog.current.near, fog.current.far] = wetFog(fogNear, fogFar, w);
    }
    if (ambient.current) ambient.current.intensity = 1.1 + 0.7 * (1 - night);

    const s = sunState(hours);
    const m = moonState(hours);
    const cam = state.camera.position;
    if (sun.current) {
      sun.current.position.set(
        cam.x + s.position[0],
        Math.max(2, s.position[1]),
        cam.z + s.position[2],
      );
      sun.current.target.position.set(cam.x, 0, cam.z);
      sun.current.target.updateMatrixWorld();
      sun.current.intensity = 1.5 * light * Math.max(0, Math.min(1, s.elevation * 3));
      const c = sunColorAt(s.elevation, sunRgb.current);
      sun.current.color.setRGB(c[0], c[1], c[2]);
    }
    if (moon.current) {
      moon.current.position.set(
        cam.x + m.position[0],
        Math.max(2, m.position[1]),
        cam.z + m.position[2],
      );
      moon.current.target.position.set(cam.x, 0, cam.z);
      moon.current.target.updateMatrixWorld();
      moon.current.intensity = 0.9 * light * Math.max(0, Math.min(1, m.elevation * 3));
    }
    if (starMaterial.current) starMaterial.current.opacity = Math.max(0, night - 0.25) * 1.3;
  });

  return (
    <>
      <color ref={background} attach="background" args={['#0a1018']} />
      <fog ref={fog} attach="fog" args={['#0a1018', fogNear, fogFar]} />
      <ambientLight ref={ambient} color="#b4c4e0" intensity={0.5} />
      <hemisphereLight args={['#cfe3ff', '#8a7f70', 0.55]} />
      <directionalLight ref={sun} color="#fff0d6" intensity={1} />
      <directionalLight ref={moon} color="#aebfff" intensity={0} />
      <Rain />
      {stars && (
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            ref={starMaterial}
            color="#f5dbab"
            size={0.6}
            sizeAttenuation
            transparent
            opacity={0}
            depthWrite={false}
            fog={false}
          />
        </points>
      )}
    </>
  );
}

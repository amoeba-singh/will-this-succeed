import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, PointLight } from 'three';
import { registerInteractable } from '@/core/interactables';
import { t } from '@/core/copy';
import { payoffCurve } from '@/activities/risk/engine';
import { rng } from '@/activities/charts/toolkit';
import { openActivityById } from '@/ui/dialogs/activity';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { CONSOLE, LIFT_X, RELIEF, SIZE, TANK } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';

/** The payoff relief: a long-call slide and a long-put cliff, built from boxes along the back wall. */
function Relief() {
  const columns = useMemo(() => {
    const call = payoffCurve('call', 20);
    const put = payoffCurve('put', 20);
    const lo = -20;
    const hi = 200;
    const norm = (v: number) => 0.2 + ((v - lo) / (hi - lo)) * (RELIEF.maxHeight - 0.2);
    return call.map((c, i) => ({
      x: -RELIEF.width / 2 + (i + 0.5) * (RELIEF.width / call.length),
      call: norm(c.pnl),
      put: norm(put[i]!.pnl),
    }));
  }, []);
  const w = RELIEF.width / columns.length;
  return (
    <group position={[0, 0, RELIEF.z]}>
      {columns.map((c, i) => (
        <group key={i} position={[c.x, 0, 0]}>
          <mesh position={[0, c.call / 2, 0.25]}>
            <boxGeometry args={[w * 0.9, c.call, 0.4]} />
            <meshStandardMaterial color="#1a2a2a" emissive="#3fa796" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0, c.put / 2, -0.25]}>
            <boxGeometry args={[w * 0.9, c.put, 0.4]} />
            <meshStandardMaterial color="#2a1a1a" emissive="#e4572e" emissiveIntensity={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Glass tank with a cloud of coloured balls, slowly turning. */
function Tank() {
  const spin = useRef<Group>(null);
  const balls = useMemo(() => {
    const r = rng(5);
    return Array.from({ length: 24 }, (_, i) => ({
      key: i,
      p: [(r() - 0.5) * 2.0, 0.4 + r() * 1.7, (r() - 0.5) * 2.0] as [number, number, number],
      c: ['#3fa796', '#efb65d', '#4c8bf5', '#e4572e', '#b07cf0'][i % 5]!,
    }));
  }, []);
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 0.4;
  });
  return (
    <group position={[TANK.x, 0, TANK.z]}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[TANK.r, TANK.r, 2.6, 28, 1, true]} />
        <meshStandardMaterial color="#9fd4ff" transparent opacity={0.18} side={2} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[TANK.r + 0.1, TANK.r + 0.1, 0.1, 28]} />
        <meshStandardMaterial color="#2c3548" />
      </mesh>
      <group ref={spin}>
        {balls.map((b) => (
          <mesh key={b.key} position={b.p}>
            <sphereGeometry args={[0.14, 12, 12]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** A ceiling light that flickers now and then, like the shock slider's panic. */
function FlickerLight() {
  const light = useRef<PointLight>(null);
  useFrame(({ clock }) => {
    const l = light.current;
    if (!l) return;
    const phase = clock.elapsedTime % 7;
    l.intensity = phase > 6 ? 8 + Math.random() * 14 : 26;
  });
  return (
    <pointLight ref={light} position={[0, 5.5, -2]} intensity={26} distance={22} color="#d6e6ff" />
  );
}

export default function RiskLabScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'risk-console',
        position: [CONSOLE.x, 0, CONSOLE.z + 1.2],
        radius: 3,
        verb: t('risk.floor.verb'),
        label: t('risk.floor.label'),
        onInteract: () => openActivityById('risk'),
      }),
    [],
  );
  return (
    <>
      <color attach="background" args={['#0a0d14']} />
      <FlickerLight />
      <pointLight position={[-8, 4, 2]} intensity={18} distance={14} color="#8fb4ff" />
      <Room size={SIZE} floorColor="#58627a" wallColor="#3a4560" ceilingColor="#252d40" windows>
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>
        <Relief />
        <Tank />
        <mesh position={[CONSOLE.x, CONSOLE.h / 2, CONSOLE.z]}>
          <boxGeometry args={[CONSOLE.w, CONSOLE.h, CONSOLE.d]} />
          <meshStandardMaterial color="#2c3548" roughness={0.5} />
        </mesh>
        <mesh position={[CONSOLE.x, CONSOLE.h + 0.55, CONSOLE.z - 0.3]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[CONSOLE.w - 0.8, 0.9, 0.06]} />
          <meshStandardMaterial color="#101827" emissive="#4c8bf5" emissiveIntensity={0.6} />
        </mesh>
        <Pantry spot={PANTRY} />
      </Room>
    </>
  );
}

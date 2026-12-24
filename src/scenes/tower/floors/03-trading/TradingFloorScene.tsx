import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, RepeatWrapping, type Group, type MeshBasicMaterial } from 'three';
import { registerInteractable } from '@/core/interactables';
import { t } from '@/core/copy';
import { emit } from '@/core/events';
import { openActivityById } from '@/ui/dialogs/activity';
import { toast } from '@/ui/dialogs/toasts';
import { LiftDoor, Room } from '../../shell/FloorRoom';
import { BELL, CLUSTERS, LIFT_X, SIZE, TERMINAL } from './layout';
import { PANTRY } from './layout';
import { Pantry } from '../../shell/Pantry';
import { formatTapeItem, tapeItems } from './tape';

/** Scrolling ticker wall. The texture lives in a ref and is attached in an effect, then scrolled each frame. */
function TickerWall({
  position,
  width,
  seed,
}: {
  position: [number, number, number];
  width: number;
  seed: number;
}) {
  const material = useRef<MeshBasicMaterial>(null);
  const tape = useRef<CanvasTexture | null>(null);
  useEffect(() => {
    const mat = material.current;
    if (!mat) return;
    const canvas = document.createElement('canvas');
    canvas.width = 3200;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#05080e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = 'bold 56px monospace';
    ctx.textBaseline = 'middle';
    let x = 20;
    for (const item of tapeItems(seed)) {
      ctx.fillStyle = item.pct >= 0 ? '#3fa796' : '#e4572e';
      const text = formatTapeItem(item) + '    ';
      ctx.fillText(text, x, 64);
      x += ctx.measureText(text).width;
      if (x > canvas.width) break;
    }
    const texture = new CanvasTexture(canvas);
    texture.wrapS = RepeatWrapping;
    texture.repeat.set(1, 1);
    tape.current = texture;
    mat.map = texture;
    mat.needsUpdate = true;
    return () => {
      tape.current = null;
      texture.dispose();
      mat.map = null;
    };
  }, [seed]);
  useFrame((_, dt) => {
    const map = tape.current;
    if (map) map.offset.x = (map.offset.x + dt * 0.02) % 1;
  });
  return (
    <mesh position={position}>
      <planeGeometry args={[width, 1.1]} />
      <meshBasicMaterial ref={material} color="#ffffff" toneMapped={false} />
    </mesh>
  );
}

/** The brass bell. Pressing E swings it for a couple of seconds. */
function Bell() {
  const swing = useRef<Group>(null);
  const rungAt = useRef(-1);
  useEffect(
    () =>
      registerInteractable({
        id: 'trading-bell',
        position: [BELL.x, 0, BELL.z],
        radius: 2.6,
        verb: t('fno.floor.bell'),
        label: t('fno.floor.bellLabel'),
        onInteract: () => {
          rungAt.current = performance.now();
          emit({ type: 'bell.rung' });
          toast(t('fno.floor.bellToast'), 'success');
        },
      }),
    [],
  );
  useFrame(() => {
    const g = swing.current;
    if (!g) return;
    const age = rungAt.current < 0 ? 99 : (performance.now() - rungAt.current) / 1000;
    g.rotation.z = age < 3 ? Math.sin(age * 14) * 0.5 * Math.exp(-age * 1.4) : 0;
  });
  return (
    <group position={[BELL.x, 0, BELL.z]}>
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[1.0, 1.4, 1.0]} />
        <meshStandardMaterial color="#4a3a2a" />
      </mesh>
      <group ref={swing} position={[0, 1.9, 0]}>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.15, 0.55, 0.7, 20]} />
          <meshStandardMaterial
            color="#d8a83e"
            metalness={0.8}
            roughness={0.3}
            emissive="#7a5a10"
            emissiveIntensity={0.5}
          />
        </mesh>
        <mesh position={[0, -0.7, 0]}>
          <sphereGeometry args={[0.1, 12, 12]} />
          <meshStandardMaterial color="#b88a2a" metalness={0.8} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

export default function TradingFloorScene() {
  useEffect(
    () =>
      registerInteractable({
        id: 'fno-terminal',
        position: [TERMINAL.x, 0, TERMINAL.z + 1.4],
        radius: 3,
        verb: t('fno.floor.verb'),
        label: t('fno.floor.label'),
        onInteract: () => openActivityById('fno'),
      }),
    [],
  );

  return (
    <>
      <color attach="background" args={['#0a0d14']} />
      <pointLight position={[0, 6, -4]} intensity={45} distance={26} color="#cfe0ff" />
      <pointLight position={[-10, 5, 5]} intensity={20} distance={18} color="#ffd9a0" />
      <Room size={SIZE} floorColor="#4f5a6e" wallColor="#36405a" ceilingColor="#222a3b" windows>
        <group position={[0, 0, SIZE.depth / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
          <LiftDoor position={[-LIFT_X, 0, 0]} />
        </group>

        {/* ticker wall: two scrolling tapes on the back wall plus a header strip */}
        <TickerWall position={[0, 5.6, -SIZE.depth / 2 + 0.3]} width={28} seed={11} />
        <TickerWall position={[0, 4.3, -SIZE.depth / 2 + 0.3]} width={28} seed={29} />
        <mesh position={[0, 5, -SIZE.depth / 2 + 0.12]}>
          <boxGeometry args={[28.6, 3.0, 0.1]} />
          <meshStandardMaterial color="#0b1018" emissive="#0f1a2b" emissiveIntensity={0.8} />
        </mesh>

        {/* F&O terminal: long desk, slanted glowing screen, big index board behind it */}
        <mesh position={[TERMINAL.x, TERMINAL.h / 2, TERMINAL.z]}>
          <boxGeometry args={[TERMINAL.w, TERMINAL.h, TERMINAL.d]} />
          <meshStandardMaterial color="#2c3548" roughness={0.5} />
        </mesh>
        <mesh position={[TERMINAL.x, TERMINAL.h + 0.5, TERMINAL.z - 0.3]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[TERMINAL.w - 0.6, 0.9, 0.06]} />
          <meshStandardMaterial color="#101827" emissive="#2b8a7a" emissiveIntensity={0.55} />
        </mesh>

        {/* desk clusters with monitors */}
        {CLUSTERS.map(([x, z, w, d], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.5, 0]}>
              <boxGeometry args={[w, 1.0, d]} />
              <meshStandardMaterial color="#3a2f4d" />
            </mesh>
            {[-1.8, 0, 1.8].map((mx) => (
              <mesh key={mx} position={[mx, 1.4, -0.4]}>
                <boxGeometry args={[1.3, 0.75, 0.06]} />
                <meshStandardMaterial
                  color="#111"
                  emissive={(i + mx) % 2 ? '#3fa796' : '#e4572e'}
                  emissiveIntensity={0.55}
                />
              </mesh>
            ))}
          </group>
        ))}

        <Bell />
        <Pantry spot={PANTRY} />
      </Room>
    </>
  );
}

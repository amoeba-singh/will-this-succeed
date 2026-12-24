import { useEffect, useMemo, useRef } from 'react';
import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  type MeshBasicMaterial,
} from 'three';
import type { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import { rng } from '@/activities/charts/toolkit';
import { emit } from '@/core/events';
import { t } from '@/core/copy';
import { registerInteractable } from '@/core/interactables';
import { Rain } from '@/core/RainLayer';
import { initialsOf, PRIVATE_LABEL, shownName } from '@/core/members';
import { CityBackdrop } from '@/scenes/commute/CityBackdrop';
import { LiftDoor } from '../../shell/FloorRoom';
import {
  AWARDS_WALL,
  BELL_FRAME,
  CAPSULE,
  LIFT_X,
  PANTRY,
  SIZE,
  SLOTS,
  TELESCOPE,
  TOWER,
} from './layout';
import { Garden } from './Garden';
import { Trophy } from './Trophy';
import { Pantry } from '../../shell/Pantry';
import { roofMembers } from './roofData';
import { awardLines } from './awardLines';
import { closeAll, openCard, openPanel } from './roofUi';

const COLS = 8;
const ROWS = 4;
const CELL = 128;

function plaqueAtlas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = COLS * CELL;
  c.height = ROWS * CELL;
  const g = c.getContext('2d');
  if (!g) return c;
  roofMembers.forEach((m, i) => {
    const x = (i % COLS) * CELL;
    const y = Math.floor(i / COLS) * CELL;
    const priv = shownName(m) === null;
    g.fillStyle = priv ? '#2b2f3a' : '#f0c76a';
    g.fillRect(x, y, CELL, CELL);
    g.strokeStyle = priv ? '#555c6e' : '#8a6420';
    g.lineWidth = 6;
    g.strokeRect(x + 5, y + 5, CELL - 10, CELL - 10);
    g.fillStyle = priv ? '#9aa3b5' : '#2a1d08';
    g.font = '800 54px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(initialsOf(m), x + CELL / 2, y + CELL / 2 - 6);
    g.font = '600 15px sans-serif';
    g.fillText(priv ? PRIVATE_LABEL : m.desk, x + CELL / 2, y + CELL - 20);
  });
  return c;
}

function awardsCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 320;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = '#1b2433';
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#f0c76a';
  g.font = '800 40px sans-serif';
  g.textAlign = 'center';
  g.fillText(t('roof.awards.title').toUpperCase(), c.width / 2, 56);
  g.font = '600 24px sans-serif';
  g.textAlign = 'left';
  g.fillStyle = '#e8e2d2';
  awardLines(roofMembers, PRIVATE_LABEL)
    .slice(0, 10)
    .forEach((line, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      g.fillText(line, 40 + col * 690, 110 + row * 40);
    });
  return c;
}

/** One plaque cell of the atlas as a quad. */
function cellGeometry(i: number): BufferGeometry {
  const u0 = (i % COLS) / COLS;
  const v1 = 1 - Math.floor(i / COLS) / ROWS;
  const du = 1 / COLS;
  const dv = 1 / ROWS;
  const g = new BufferGeometry();
  g.setAttribute(
    'position',
    new Float32BufferAttribute([-0.4, -0.4, 0, 0.4, -0.4, 0, 0.4, 0.4, 0, -0.4, 0.4, 0], 3),
  );
  g.setAttribute(
    'uv',
    new Float32BufferAttribute([u0, v1 - dv, u0 + du, v1 - dv, u0 + du, v1, u0, v1], 2),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

function Plaques() {
  const mats = useRef<MeshBasicMaterial[]>([]);
  const geos = useMemo(() => roofMembers.slice(0, SLOTS.length).map((_, i) => cellGeometry(i)), []);
  useEffect(() => {
    const tex = new CanvasTexture(plaqueAtlas());
    for (const m of mats.current) {
      if (m) {
        m.map = tex;
        m.needsUpdate = true;
      }
    }
    return () => tex.dispose();
  }, []);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  useEffect(() => {
    const offs = roofMembers.slice(0, SLOTS.length).map((m, i) => {
      const s = SLOTS[i]!;
      const name = shownName(m);
      return registerInteractable({
        id: `plaque-${m.id}`,
        position: [s.stand[0], 0, s.stand[1]],
        radius: 1.1,
        verb: t('roof.verbs.read'),
        label: name ?? t('roof.labels.private'),
        onInteract: () => openCard(m.id),
      });
    });
    return () => offs.forEach((off) => off());
  }, []);
  return (
    <>
      {geos.map((g, i) => (
        <mesh
          key={i}
          geometry={g}
          position={SLOTS[i]!.position}
          rotation={[0, SLOTS[i]!.plaqueYaw, 0]}
        >
          <meshBasicMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            color="#ffffff"
          />
        </mesh>
      ))}
    </>
  );
}

function AwardsWall() {
  const mat = useRef<MeshBasicMaterial>(null);
  useEffect(() => {
    const tex = new CanvasTexture(awardsCanvas());
    const m = mat.current;
    if (m) {
      m.map = tex;
      m.needsUpdate = true;
    }
    return () => tex.dispose();
  }, []);
  return (
    <group position={[AWARDS_WALL.x, 0, AWARDS_WALL.z]}>
      <mesh position={[0, AWARDS_WALL.h / 2, 0]}>
        <boxGeometry args={[AWARDS_WALL.w, AWARDS_WALL.h, 0.5]} />
        <meshStandardMaterial color="#1b2433" />
      </mesh>
      <mesh position={[0, 1.9, 0.26]}>
        <planeGeometry args={[AWARDS_WALL.w - 1, (AWARDS_WALL.w - 1) * (320 / 1400)]} />
        <meshBasicMaterial ref={mat} color="#ffffff" />
      </mesh>
    </group>
  );
}

function Bell() {
  const bell = useRef<Mesh>(null);
  const swing = useRef(0);
  useEffect(
    () =>
      registerInteractable({
        id: 'closing-bell',
        position: [BELL_FRAME.x, 0, BELL_FRAME.z - 1.6],
        radius: 2,
        verb: t('roof.verbs.ring'),
        label: t('roof.labels.bell'),
        onInteract: () => {
          swing.current = 1;
          emit({ type: 'bell.rung' });
          openPanel('finale');
        },
      }),
    [],
  );
  useFrame((_, dt) => {
    const b = bell.current;
    if (!b) return;
    swing.current = Math.max(0, swing.current - dt * 0.4);
    b.rotation.z = Math.sin(performance.now() / 90) * swing.current * 0.5;
  });
  return (
    <group position={[BELL_FRAME.x, 0, BELL_FRAME.z]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (BELL_FRAME.w / 2 - 0.1), 1.4, 0]}>
          <boxGeometry args={[0.2, 2.8, 0.3]} />
          <meshStandardMaterial color="#7a4b22" />
        </mesh>
      ))}
      <mesh position={[0, 2.8, 0]}>
        <boxGeometry args={[BELL_FRAME.w, 0.2, 0.3]} />
        <meshStandardMaterial color="#7a4b22" />
      </mesh>
      <group position={[0, 2.7, 0]}>
        <mesh ref={bell} position={[0, -0.6, 0]}>
          <cylinderGeometry args={[0.2, 0.7, 1.0, 24]} />
          <meshStandardMaterial
            color="#e0a93a"
            metalness={0.8}
            roughness={0.3}
            emissive="#6a4310"
          />
        </mesh>
      </group>
    </group>
  );
}

function Capsule() {
  useEffect(
    () =>
      registerInteractable({
        id: 'time-capsule',
        position: [CAPSULE.x, 0, CAPSULE.z - 1.3],
        radius: 1.8,
        verb: t('roof.verbs.open'),
        label: t('roof.labels.capsule'),
        onInteract: () => openPanel('capsule'),
      }),
    [],
  );
  return (
    <group position={[CAPSULE.x, 0, CAPSULE.z]}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 1.0, 20]} />
        <meshStandardMaterial color="#9aa7b8" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#c4ceda" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.55, 0.455]}>
        <circleGeometry args={[0.16, 16]} />
        <meshBasicMaterial color="#ffd166" />
      </mesh>
    </group>
  );
}

function Telescope() {
  useEffect(
    () =>
      registerInteractable({
        id: 'telescope',
        position: [TELESCOPE.x, 0, TELESCOPE.z - 1.3],
        radius: 1.8,
        verb: t('roof.verbs.look'),
        label: t('roof.labels.telescope'),
        onInteract: () => openPanel('constellation'),
      }),
    [],
  );
  return (
    <group position={[TELESCOPE.x, 0, TELESCOPE.z]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[
            Math.cos((i * Math.PI * 2) / 3) * 0.25,
            0.6,
            Math.sin((i * Math.PI * 2) / 3) * 0.25,
          ]}
          rotation={[
            Math.sin((i * Math.PI * 2) / 3) * 0.25,
            0,
            -Math.cos((i * Math.PI * 2) / 3) * 0.25,
          ]}
        >
          <cylinderGeometry args={[0.03, 0.03, 1.2, 6]} />
          <meshStandardMaterial color="#3a3f4a" />
        </mesh>
      ))}
      <mesh position={[0, 1.3, 0]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.1, 0.14, 1.0, 14]} />
        <meshStandardMaterial color="#c9a24a" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}

function Stars() {
  const positions = useMemo(() => {
    const r = rng(42);
    const a = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const th = r() * Math.PI * 2;
      const ph = Math.acos(0.1 + r() * 0.9);
      a[i * 3] = Math.sin(ph) * Math.cos(th) * 140;
      a[i * 3 + 1] = Math.cos(ph) * 140;
      a[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * 140;
    }
    return a;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={1.8} sizeAttenuation={false} color="#ffffff" />
    </points>
  );
}

export default function RoofScene() {
  useEffect(() => () => closeAll(), []);
  const { width, depth } = SIZE;
  return (
    <>
      <color attach="background" args={['#070b1a']} />
      <ambientLight intensity={1.6} color="#8fa2d6" />
      <directionalLight position={[-20, 30, 10]} intensity={1.2} color="#bcd0ff" />
      <pointLight position={[0, 4, 0]} intensity={40} distance={30} color="#ffd9a0" />
      <Stars />
      <Rain />
      <mesh position={[-40, 55, -90]}>
        <sphereGeometry args={[5, 24, 16]} />
        <meshBasicMaterial color="#f4f1e0" />
      </mesh>
      <group position={[0, -30, -70]} scale={1.2}>
        <CityBackdrop seed={11} />
      </group>

      {/* deck and parapet */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[width, 0.1, depth]} />
        <meshStandardMaterial color="#6b7488" roughness={0.95} />
      </mesh>
      {(
        [
          [0, -depth / 2, width, 0.3],
          [0, depth / 2, width, 0.3],
          [-width / 2, 0, 0.3, depth],
          [width / 2, 0, 0.3, depth],
        ] as const
      ).map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, SIZE.height / 2, z]}>
          <boxGeometry args={[w, SIZE.height, d]} />
          <meshStandardMaterial color="#555b6a" />
        </mesh>
      ))}

      {/* lift tower */}
      <mesh position={[TOWER.x, TOWER.h / 2, TOWER.z]}>
        <boxGeometry args={[TOWER.w, TOWER.h, TOWER.d]} />
        <meshStandardMaterial color="#4a5164" />
      </mesh>
      <group position={[LIFT_X, 0, TOWER.z - TOWER.d / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
        <LiftDoor position={[0, 0, 0]} />
      </group>

      {/* pillars */}
      {SLOTS.filter((s) => s.face === 0).map((s) => (
        <mesh key={s.pillar} position={[s.centre[0], 1.5, s.centre[1]]}>
          <boxGeometry args={[1, 3, 1]} />
          <meshStandardMaterial color="#4b5470" />
        </mesh>
      ))}

      <Plaques />
      <AwardsWall />
      <Bell />
      <Capsule />
      <Telescope />
      <Garden />
      <Trophy />
      <Pantry spot={PANTRY} />
    </>
  );
}

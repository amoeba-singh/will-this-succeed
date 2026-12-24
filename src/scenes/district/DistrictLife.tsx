import { useFrame } from '@react-three/fiber';
import { t } from '@/core/copy';
import { useGameStore } from '@/core/store';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  Color,
  Object3D,
  SRGBColorSpace,
  type Group,
  type InstancedMesh,
  type MeshStandardMaterial,
} from 'three';
import { seededRandom } from '@/scenes/landing/skyline';
import { BOUNDS, LAMPS, LAWN, PUDDLES, ROAD, STATION, TREES } from './layout';

const tmp = new Object3D();
const CANOPY_GREENS = ['#3f8a4a', '#5aa04a', '#2f7a45', '#79ad50'];

/** Every tree: one trunk mesh and two canopy blobs, drawn as three instanced meshes. */
export function Trees() {
  const trunks = useRef<InstancedMesh>(null);
  const low = useRef<InstancedMesh>(null);
  const high = useRef<InstancedMesh>(null);
  const rand = useMemo(() => seededRandom(88), []);
  const picks = useMemo(
    () =>
      TREES.map(() => ({ s: 0.85 + rand() * 0.5, c: Math.floor(rand() * CANOPY_GREENS.length) })),
    [rand],
  );
  useLayoutEffect(() => {
    const color = new Color();
    TREES.forEach((p, i) => {
      const { s, c } = picks[i]!;
      tmp.rotation.set(0, i, 0);
      tmp.scale.setScalar(s);
      tmp.position.set(p[0], 1.1 * s, p[2]);
      tmp.updateMatrix();
      trunks.current?.setMatrixAt(i, tmp.matrix);
      tmp.position.set(p[0], 3.0 * s, p[2]);
      tmp.updateMatrix();
      low.current?.setMatrixAt(i, tmp.matrix);
      low.current?.setColorAt(i, color.set(CANOPY_GREENS[c]!));
      tmp.position.set(p[0], 4.2 * s, p[2]);
      tmp.scale.setScalar(s * 0.7);
      tmp.updateMatrix();
      high.current?.setMatrixAt(i, tmp.matrix);
      high.current?.setColorAt(i, color.set(CANOPY_GREENS[(c + 1) % CANOPY_GREENS.length]!));
    });
    for (const m of [trunks, low, high]) {
      if (m.current) {
        m.current.instanceMatrix.needsUpdate = true;
        if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true;
      }
    }
  }, [picks]);
  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, undefined, TREES.length]}>
        <cylinderGeometry args={[0.18, 0.26, 2.2, 7]} />
        <meshStandardMaterial color="#6b4a2f" />
      </instancedMesh>
      <instancedMesh ref={low} args={[undefined, undefined, TREES.length]}>
        <icosahedronGeometry args={[1.7, 1]} />
        <meshStandardMaterial color="#ffffff" flatShading />
      </instancedMesh>
      <instancedMesh ref={high} args={[undefined, undefined, TREES.length]}>
        <icosahedronGeometry args={[1.7, 1]} />
        <meshStandardMaterial color="#ffffff" flatShading />
      </instancedMesh>
    </>
  );
}

export function Lawn() {
  const cx = (LAWN.minX + LAWN.maxX) / 2;
  const cz = (LAWN.minZ + LAWN.maxZ) / 2;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.012, cz]}>
      <planeGeometry args={[LAWN.maxX - LAWN.minX, LAWN.maxZ - LAWN.minZ]} />
      <meshStandardMaterial color="#6fa65a" roughness={1} />
    </mesh>
  );
}

interface Vehicle {
  lane: number;
  dir: 1 | -1;
  x: number;
  speed: number;
  body: string;
  roof: string;
  len: number;
  h: number;
}

const VEHICLES: Vehicle[] = [
  {
    lane: ROAD.laneWest,
    dir: -1,
    x: 30,
    speed: 7,
    body: '#c0392b',
    roof: '#e8dcc0',
    len: 5.4,
    h: 2.2,
  },
  {
    lane: ROAD.laneEast,
    dir: 1,
    x: -30,
    speed: 9,
    body: '#1c1f24',
    roof: '#e6b422',
    len: 2.8,
    h: 1.3,
  },
  {
    lane: ROAD.laneEast,
    dir: 1,
    x: 10,
    speed: 8,
    body: '#3b7dd8',
    roof: '#3b7dd8',
    len: 2.6,
    h: 1.2,
  },
  {
    lane: ROAD.laneWest,
    dir: -1,
    x: -20,
    speed: 10,
    body: '#1c1f24',
    roof: '#e6b422',
    len: 2.8,
    h: 1.3,
  },
  {
    lane: ROAD.laneWest,
    dir: -1,
    x: 8,
    speed: 6,
    body: '#e8e8e8',
    roof: '#e8e8e8',
    len: 2.6,
    h: 1.2,
  },
];

/** Cars, taxis and a bus loop along the road. Purely decorative; the kerb railing keeps you off. */
export function Traffic() {
  const refs = useRef<(Group | null)[]>([]);
  const span = BOUNDS[2] - BOUNDS[0] + 12;
  const x0 = useRef(VEHICLES.map((v) => v.x));
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.1);
    VEHICLES.forEach((v, i) => {
      let x = x0.current[i]! + v.dir * v.speed * step;
      if (x > BOUNDS[2] + 6) x -= span;
      if (x < BOUNDS[0] - 6) x += span;
      x0.current[i] = x;
      const g = refs.current[i];
      if (g) g.position.x = x;
    });
  });
  return (
    <>
      {VEHICLES.map((v, i) => (
        <group
          key={i}
          ref={(g) => {
            refs.current[i] = g;
          }}
          position={[v.x, 0, v.lane]}
          rotation={[0, v.dir === 1 ? 0 : Math.PI, 0]}
        >
          <mesh position={[0, v.h / 2 + 0.25, 0]}>
            <boxGeometry args={[v.len, v.h * 0.6, 1.8]} />
            <meshStandardMaterial color={v.body} roughness={0.6} />
          </mesh>
          <mesh position={[-v.len * 0.05, v.h * 0.8 + 0.25, 0]}>
            <boxGeometry args={[v.len * 0.6, v.h * 0.4, 1.7]} />
            <meshStandardMaterial color={v.roof} roughness={0.6} />
          </mesh>
          <mesh position={[v.len / 2 + 0.02, 0.8, 0.55]}>
            <boxGeometry args={[0.05, 0.25, 0.3]} />
            <meshStandardMaterial color="#fff6d0" emissive="#fff0b0" emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[v.len / 2 + 0.02, 0.8, -0.55]}>
            <boxGeometry args={[0.05, 0.25, 0.3]} />
            <meshStandardMaterial color="#fff6d0" emissive="#fff0b0" emissiveIntensity={1.2} />
          </mesh>
        </group>
      ))}
    </>
  );
}

const PIGEONS: [number, number][] = [
  [7, -2],
  [8.4, -3.2],
  [9.2, -1.6],
  [6.4, -3.6],
  [10, -3],
];

/** A few pigeons pecking about the plaza. */
export function Pigeons() {
  const mesh = useRef<InstancedMesh>(null);
  useFrame((s) => {
    const m = mesh.current;
    if (!m) return;
    const t = s.clock.elapsedTime;
    PIGEONS.forEach(([x, z], i) => {
      const peck = Math.max(0, Math.sin(t * 3 + i * 1.7));
      tmp.position.set(x + Math.sin(t * 0.3 + i) * 0.5, 0.16, z + Math.cos(t * 0.27 + i) * 0.5);
      tmp.rotation.set(peck * 0.5, i * 1.3 + t * 0.2, 0);
      tmp.scale.setScalar(1);
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PIGEONS.length]} frustumCulled={false}>
      <boxGeometry args={[0.18, 0.18, 0.34]} />
      <meshStandardMaterial color="#8a8f99" />
    </instancedMesh>
  );
}

const BUNTING_SPANS: [number, number][] = [
  [9, 0],
  [0, 1],
  [1, 2],
  [3, 4],
  [5, 6],
  [7, 8],
];
const FLAGS_PER_SPAN = 7;
const BUNTING_COLOURS = ['#ff7a59', '#ffd23f', '#3bb273', '#4aa3df', '#e84a8a'];

/** Festival flags strung between street lamps. */
export function Bunting() {
  const mesh = useRef<InstancedMesh>(null);
  const total = BUNTING_SPANS.length * FLAGS_PER_SPAN;
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new Color();
    let n = 0;
    for (const [a, b] of BUNTING_SPANS) {
      const pa = LAMPS[a]!;
      const pb = LAMPS[b]!;
      const yaw = Math.atan2(pb[0] - pa[0], pb[2] - pa[2]) + Math.PI / 2;
      for (let k = 0; k < FLAGS_PER_SPAN; k++) {
        const f = (k + 1) / (FLAGS_PER_SPAN + 1);
        const sag = Math.sin(f * Math.PI) * 0.5;
        tmp.position.set(pa[0] + (pb[0] - pa[0]) * f, 4.5 - sag - 0.2, pa[2] + (pb[2] - pa[2]) * f);
        tmp.rotation.set(0, yaw, Math.PI);
        tmp.scale.setScalar(1);
        tmp.updateMatrix();
        m.setMatrixAt(n, tmp.matrix);
        m.setColorAt(n, c.set(BUNTING_COLOURS[n % BUNTING_COLOURS.length]!));
        n++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, total]}>
      <coneGeometry args={[0.2, 0.45, 3]} />
      <meshStandardMaterial color="#ffffff" side={2} />
    </instancedMesh>
  );
}

const LANTERNS_PER_SPAN = 5;

/** Paper lanterns strung along the same lines as the bunting, lit only during the festival. */
export function Lanterns() {
  const on = useGameStore((s) => s.activeEvent === 'festival');
  if (!on) return null;
  return <LanternStrings />;
}

function LanternStrings() {
  const mesh = useRef<InstancedMesh>(null);
  const total = BUNTING_SPANS.length * LANTERNS_PER_SPAN;
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new Color();
    let n = 0;
    for (const [a, b] of BUNTING_SPANS) {
      const pa = LAMPS[a]!;
      const pb = LAMPS[b]!;
      for (let k = 0; k < LANTERNS_PER_SPAN; k++) {
        const f = (k + 0.5) / LANTERNS_PER_SPAN;
        const sag = Math.sin(f * Math.PI) * 0.5;
        tmp.position.set(pa[0] + (pb[0] - pa[0]) * f, 4.0 - sag, pa[2] + (pb[2] - pa[2]) * f);
        tmp.rotation.set(0, 0, 0);
        tmp.scale.set(1, 1.25, 1);
        tmp.updateMatrix();
        m.setMatrixAt(n, tmp.matrix);
        m.setColorAt(n, c.set(BUNTING_COLOURS[(n + 2) % BUNTING_COLOURS.length]!));
        n++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, total]}>
      <sphereGeometry args={[0.28, 10, 8]} />
      <meshStandardMaterial
        color="#ffffff"
        emissive="#ffb347"
        emissiveIntensity={1.4}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/** Railing between the pavement and the road. */
export function Railing() {
  const w = BOUNDS[2] - BOUNDS[0];
  return (
    <group position={[(BOUNDS[0] + BOUNDS[2]) / 2, 0, ROAD.minZ + 0.25]}>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[w, 0.08, 0.08]} />
        <meshStandardMaterial color="#d6a21f" />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[w, 0.06, 0.06]} />
        <meshStandardMaterial color="#d6a21f" />
      </mesh>
    </group>
  );
}

/** Dark glossy puddles on the street. Only drawn while it rains. */
export function Puddles() {
  const raining = useGameStore((s) => s.raining);
  if (!raining) return null;
  return (
    <>
      {PUDDLES.map(([x, z, r]) => (
        <mesh key={`${x},${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]}>
          <circleGeometry args={[r * 0.8, 20]} />
          <meshStandardMaterial
            color="#46627d"
            roughness={0.08}
            metalness={0.6}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </>
  );
}

function drawBoard(text: string, wet: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 220;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = wet ? '#5a1d1d' : '#0e2f45';
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = wet ? '#ff8a6a' : '#7fd0f2';
  g.lineWidth = 8;
  g.strokeRect(8, 8, c.width - 16, c.height - 16);
  g.fillStyle = wet ? '#ffd2a8' : '#e8f7ff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 64;
  g.font = `800 ${size}px sans-serif`;
  while (g.measureText(text).width > c.width - 90 && size > 24) {
    size -= 4;
    g.font = `800 ${size}px sans-serif`;
  }
  g.fillText(text, c.width / 2, c.height / 2);
  return c;
}

/** The station's indicator board. Shows a monsoon delay while it rains. */
export function StationBoard() {
  const raining = useGameStore((s) => s.raining);
  const mat = useRef<MeshStandardMaterial>(null);
  useEffect(() => {
    const tex = new CanvasTexture(
      drawBoard(t(raining ? 'district.board.rain' : 'district.board.normal'), raining),
    );
    tex.colorSpace = SRGBColorSpace;
    const m = mat.current;
    if (m) {
      m.map = tex;
      m.emissiveMap = tex;
      m.needsUpdate = true;
    }
    return () => tex.dispose();
  }, [raining]);
  const mid = (STATION.minZ + STATION.maxZ) / 2;
  return (
    <mesh position={[STATION.maxX + 0.2, 6.4, mid - 4]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[6.8, 1.45]} />
      <meshStandardMaterial ref={mat} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
    </mesh>
  );
}

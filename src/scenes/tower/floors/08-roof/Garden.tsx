import { useLayoutEffect, useRef } from 'react';
import { Color, Object3D, type InstancedMesh } from 'three';
import { BENCHES, GARDEN_TREES, PILLAR_COLUMNS, PILLAR_ROWS, PLANTERS } from './layout';

const tmp = new Object3D();
const BLOOMS = ['#e84a8a', '#ffd23f', '#ff7a59', '#b565d9', '#ffffff'];
const BULBS_PER_SPAN = 9;

/** Flowers dotted over the garden beds, as one instanced mesh. */
function Blooms() {
  const mesh = useRef<InstancedMesh>(null);
  const total = PLANTERS.length * 24;
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const c = new Color();
    let n = 0;
    PLANTERS.forEach(([x, z, w, d], pi) => {
      for (let i = 0; i < 24; i++) {
        const fx = ((i * 7 + pi * 3) % 5) / 4 - 0.5;
        const fz = i / 23 - 0.5;
        tmp.position.set(x + fx * (w - 0.3), 0.72, z + fz * (d - 0.8));
        tmp.scale.setScalar(0.8 + ((i * 13) % 5) * 0.1);
        tmp.updateMatrix();
        m.setMatrixAt(n, tmp.matrix);
        m.setColorAt(n, c.set(BLOOMS[(i + pi) % BLOOMS.length]!));
        n++;
      }
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, total]}>
      <sphereGeometry args={[0.1, 8, 6]} />
      <meshStandardMaterial color="#ffffff" />
    </instancedMesh>
  );
}

/** Warm bulbs strung between the pillar rows, so the garden glows after dark. */
function StringLights() {
  const mesh = useRef<InstancedMesh>(null);
  const spans = PILLAR_ROWS.length * (PILLAR_COLUMNS.length - 1);
  const total = spans * BULBS_PER_SPAN;
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    let n = 0;
    for (const z of PILLAR_ROWS) {
      for (let c = 0; c < PILLAR_COLUMNS.length - 1; c++) {
        const x0 = PILLAR_COLUMNS[c]!;
        const x1 = PILLAR_COLUMNS[c + 1]!;
        for (let k = 0; k < BULBS_PER_SPAN; k++) {
          const f = (k + 0.5) / BULBS_PER_SPAN;
          tmp.position.set(x0 + (x1 - x0) * f, 2.9 - Math.sin(f * Math.PI) * 0.35, z);
          tmp.scale.setScalar(1);
          tmp.updateMatrix();
          m.setMatrixAt(n++, tmp.matrix);
        }
      }
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, total]}>
      <sphereGeometry args={[0.07, 8, 6]} />
      <meshStandardMaterial color="#fff2cc" emissive="#ffd98a" emissiveIntensity={2.2} />
    </instancedMesh>
  );
}

/** The terrace garden: long flower beds with trees, benches, and string lights over the deck. */
export function Garden() {
  return (
    <group>
      {PLANTERS.map(([x, z, w, d]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[w, 0.6, d]} />
            <meshStandardMaterial color="#8a5a3a" />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[w - 0.1, 0.06, d - 0.1]} />
            <meshStandardMaterial color="#3f7a3a" roughness={1} />
          </mesh>
        </group>
      ))}
      {GARDEN_TREES.map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0.6, z]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 1.8, 7]} />
            <meshStandardMaterial color="#6b4a2f" />
          </mesh>
          <mesh position={[0, 2.4, 0]}>
            <icosahedronGeometry args={[1.1, 1]} />
            <meshStandardMaterial color="#4c9a4a" flatShading />
          </mesh>
          <mesh position={[0, 3.3, 0]}>
            <icosahedronGeometry args={[0.75, 1]} />
            <meshStandardMaterial color="#63ad52" flatShading />
          </mesh>
        </group>
      ))}
      {BENCHES.map(([x, z, r]) => (
        <group key={x} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[2, 0.1, 0.5]} />
            <meshStandardMaterial color="#8b5e3c" />
          </mesh>
          <mesh position={[0, 0.85, -0.22]}>
            <boxGeometry args={[2, 0.5, 0.06]} />
            <meshStandardMaterial color="#8b5e3c" />
          </mesh>
          {[-0.8, 0.8].map((lx) => (
            <mesh key={lx} position={[lx, 0.22, 0]}>
              <boxGeometry args={[0.08, 0.44, 0.4]} />
              <meshStandardMaterial color="#3a3a3a" />
            </mesh>
          ))}
        </group>
      ))}
      <Blooms />
      <StringLights />
    </group>
  );
}

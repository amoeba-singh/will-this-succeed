import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, type Mesh, type MeshStandardMaterial } from 'three';
import { getWorldHours } from '@/core/clock';
import { copy } from '@/core/copy';
import { glowFactor } from '@/core/sky';
import { makeBuildingGeometry } from '@/scenes/landing/buildingKit';
import { seededRandom } from '@/scenes/landing/skyline';
import { TINTS, makeFacade, type Facade } from './facades';
import { makeBlocks, type Block, type BlockStyle } from './layout';

const STYLES: BlockStyle[] = ['apartment', 'office', 'heritage', 'mall', 'construction'];

/** Where billboards go: the first few blocks of these styles, on the face that looks at the plaza. */
const AD_STYLES: BlockStyle[] = ['office', 'mall', 'apartment'];
const MAX_ADS = 6;

function faceOffset(
  b: Block,
  lift: number,
): { position: [number, number, number]; rotationY: number } {
  const y = Math.min(b.h * 0.5, lift);
  switch (b.facing) {
    case 'south':
      return { position: [b.x, y, b.z + b.d / 2 + 0.06], rotationY: 0 };
    case 'north':
      return { position: [b.x, y, b.z - b.d / 2 - 0.06], rotationY: Math.PI };
    case 'west':
      return { position: [b.x - b.w / 2 - 0.06, y, b.z], rotationY: -Math.PI / 2 };
    default:
      return { position: [b.x + b.w / 2 + 0.06, y, b.z], rotationY: Math.PI / 2 };
  }
}

const ADS_COLOURS = ['#ffcf4d', '#ff7a59', '#6ad0c2', '#f2a7c8', '#9ad65c', '#7fb0ff'];

function drawAd(text: string, bg: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#1b1b1b';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 246);
  g.fillStyle = '#1b1b1b';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 54;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  g.font = `800 ${size}px sans-serif`;
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > 440 && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  lines.push(line);
  if (lines.length > 3) size = 40;
  g.font = `800 ${size}px sans-serif`;
  lines.forEach((l, i) => g.fillText(l, 256, 128 + (i - (lines.length - 1) / 2) * (size + 8)));
  return c;
}

function Billboard({ block, text, colour }: { block: Block; text: string; colour: string }) {
  const mat = useRef<MeshStandardMaterial>(null);
  const { position, rotationY } = faceOffset(block, 9);
  useEffect(() => {
    const tex = new CanvasTexture(drawAd(text, colour));
    const m = mat.current;
    if (m) {
      m.map = tex;
      m.emissiveMap = tex;
      m.needsUpdate = true;
    }
    return () => tex.dispose();
  }, [text, colour]);
  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={[7, 3.5]} />
      <meshStandardMaterial ref={mat} color="#ffffff" emissive="#ffffff" emissiveIntensity={0.25} />
    </mesh>
  );
}

/** Things on the roof that tell one kind of building from another. */
function RoofExtras({ block }: { block: Block }) {
  const { x, z, w, d, h, style } = block;
  switch (style) {
    case 'apartment':
      return (
        <group position={[x, h, z]}>
          <mesh position={[-w * 0.2, 0.9, -d * 0.15]}>
            <cylinderGeometry args={[0.9, 0.9, 1.8, 14]} />
            <meshStandardMaterial color="#2b4a63" />
          </mesh>
          <mesh position={[w * 0.22, 0.7, d * 0.2]}>
            <boxGeometry args={[1.6, 1.4, 1.6]} />
            <meshStandardMaterial color="#cbbfae" />
          </mesh>
        </group>
      );
    case 'office':
      return (
        <group position={[x, h, z]}>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[w * 0.5, 1.6, d * 0.4]} />
            <meshStandardMaterial color="#8c99a3" />
          </mesh>
          <mesh position={[w * 0.25, 3, d * 0.1]}>
            <boxGeometry args={[0.12, 4, 0.12]} />
            <meshStandardMaterial color="#444" />
          </mesh>
        </group>
      );
    case 'heritage':
      return (
        <group position={[x, h, z]}>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[w + 0.4, 1, d + 0.4]} />
            <meshStandardMaterial color="#d8c79b" />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <sphereGeometry args={[1.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#9c5a3c" />
          </mesh>
        </group>
      );
    case 'mall':
      return (
        <mesh position={[x, h + 0.7, z]}>
          <boxGeometry args={[w * 0.8, 1.4, 0.4]} />
          <meshStandardMaterial color="#e07b39" emissive="#e07b39" emissiveIntensity={0.5} />
        </mesh>
      );
    default:
      return (
        <group position={[x, h, z]}>
          <mesh position={[w * 0.3, 7, 0]}>
            <boxGeometry args={[0.35, 14, 0.35]} />
            <meshStandardMaterial color="#e8b229" />
          </mesh>
          <mesh position={[w * 0.3 - 3, 13.6, 0]}>
            <boxGeometry args={[12, 0.35, 0.35]} />
            <meshStandardMaterial color="#e8b229" />
          </mesh>
          <mesh position={[w * 0.3 + 3.4, 13.2, 0]}>
            <boxGeometry args={[1.6, 1.2, 1]} />
            <meshStandardMaterial color="#666" />
          </mesh>
        </group>
      );
  }
}

/** The ring of buildings around the district: five looks, tinted, with roofs and billboards. */
export function DistrictBuildings() {
  const blocks = useMemo(() => makeBlocks(), []);
  const rand = useMemo(() => seededRandom(5), []);
  const facades = useMemo(
    () => Object.fromEntries(STYLES.map((s) => [s, makeFacade(s)])) as Record<BlockStyle, Facade>,
    [],
  );
  const built = useMemo(
    () =>
      blocks.map((b) => {
        const tints = TINTS[b.style];
        return {
          b,
          geometry: makeBuildingGeometry({
            ...b,
            uOffset: rand(),
            vOffset: rand(),
            tower: false,
          }),
          tint: tints[Math.floor(rand() * tints.length)]!,
        };
      }),
    [blocks, rand],
  );
  const materials = useRef<MeshStandardMaterial[]>([]);
  const meshes = useRef<Mesh[]>([]);

  useEffect(
    () => () => {
      built.forEach((x) => x.geometry.dispose());
      for (const f of Object.values(facades)) {
        f.map.dispose();
        f.glow.dispose();
      }
    },
    [built, facades],
  );

  useFrame(() => {
    const glow = glowFactor(getWorldHours());
    for (const m of materials.current) if (m) m.emissiveIntensity = 0.12 + 1.1 * glow;
  });

  const ads = copy.all('district.ads');
  const adBlocks = useMemo(
    () =>
      blocks
        .filter((b) => AD_STYLES.includes(b.style) && b.h > 9)
        .filter((_, i) => i % 3 === 0)
        .slice(0, MAX_ADS),
    [blocks],
  );

  return (
    <>
      {built.map(({ b, geometry, tint }, i) => (
        <group key={i}>
          <mesh
            ref={(m) => {
              if (m) meshes.current[i] = m;
            }}
            geometry={geometry}
            position={[b.x, 0, b.z]}
          >
            <meshStandardMaterial
              ref={(m) => {
                if (m) materials.current[i] = m;
              }}
              color={tint}
              map={facades[b.style].map}
              roughness={0.85}
              emissive="#ffffff"
              emissiveMap={facades[b.style].glow}
              emissiveIntensity={0.1}
            />
          </mesh>
          <RoofExtras block={b} />
        </group>
      ))}
      {adBlocks.map((b, i) => (
        <Billboard
          key={`ad${i}`}
          block={b}
          text={ads[i % ads.length]!}
          colour={ADS_COLOURS[i % ADS_COLOURS.length]!}
        />
      ))}
    </>
  );
}

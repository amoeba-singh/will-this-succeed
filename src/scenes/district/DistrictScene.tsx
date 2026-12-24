import { recordStats } from '@/ui/photo/runStats';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Mesh, MeshStandardMaterial } from 'three';
import { getWorldHours } from '@/core/clock';
import { registerInteractable } from '@/core/interactables';
import { NpcLayer } from '@/core/npc/NpcLayer';
import { NPCS } from './npcs';
import { findEgg } from '@/core/journal';
import { EGGS } from './eggs';
import { Whistle } from './Whistle';
import { toast } from '@/ui/dialogs/toasts';
import { PlayerController } from '@/core/player/PlayerController';
import { t } from '@/core/copy';
import { glowFactor } from '@/core/sky';
import { SkyRig } from '@/core/SkyRig';
import { useGameStore } from '@/core/store';
import { enterTower } from '@/scenes/tower/shell/floorManager';
import { makeBuildingGeometry, makeWindowTexture } from '@/scenes/landing/buildingKit';
import { DistrictBuildings } from './DistrictBuildings';
import {
  Bunting,
  Lanterns,
  Lawn,
  Pigeons,
  Puddles,
  Railing,
  StationBoard,
  Traffic,
  Trees,
} from './DistrictLife';
import {
  ANCHORS,
  BOUNDS,
  COLLIDERS,
  DOOR_POSITION,
  LAMPS,
  PROPS,
  SCULPTURE,
  SKYWALK,
  SKYWALK_BRIDGE,
  SKYWALK_PILLARS,
  STAIR_TOWER,
  STATION,
  TOWER,
  type Prop,
} from './layout';

function Ground() {
  const w = BOUNDS[2] - BOUNDS[0] + 40;
  const d = BOUNDS[3] - BOUNDS[1] + 40;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, (BOUNDS[1] + BOUNDS[3]) / 2]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#78838f" roughness={1} />
      </mesh>
      {/* plaza in front of the tower */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]}>
        <planeGeometry args={[34, 28]} />
        <meshStandardMaterial color="#cbc1ae" roughness={0.95} />
      </mesh>
      {/* walkway from the station to the plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-18, 0.005, 3]}>
        <planeGeometry args={[40, 7]} />
        <meshStandardMaterial color="#a8a092" roughness={0.95} />
      </mesh>
      {/* road along the south edge with a dashed centre line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 29]}>
        <planeGeometry args={[110, 9]} />
        <meshStandardMaterial color="#1d2025" roughness={1} />
      </mesh>
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-48 + i * 6, 0.01, 29]}>
          <planeGeometry args={[2.4, 0.18]} />
          <meshStandardMaterial color="#d9c46a" />
        </mesh>
      ))}
    </>
  );
}

function StationBuilding() {
  const mid = (STATION.minZ + STATION.maxZ) / 2;
  return (
    <group>
      <mesh position={[(STATION.minX + STATION.maxX) / 2, 4.5, mid]}>
        <boxGeometry args={[STATION.maxX - STATION.minX, 9, STATION.maxZ - STATION.minZ]} />
        <meshStandardMaterial color="#a68f72" roughness={0.9} />
      </mesh>
      {/* canopy over the exit and the name board */}
      <mesh position={[STATION.maxX + 0.8, 4.2, mid - 4]}>
        <boxGeometry args={[2.6, 0.2, 9]} />
        <meshStandardMaterial color="#2c6c8f" />
      </mesh>
      <mesh position={[STATION.maxX + 0.05, 6.4, mid - 4]}>
        <boxGeometry args={[0.2, 1.6, 7]} />
        <meshStandardMaterial color="#1b4f72" emissive="#2d86b8" emissiveIntensity={0.5} />
      </mesh>
      {/* dark doorway */}
      <mesh position={[STATION.maxX + 0.02, 1.6, mid - 4]}>
        <boxGeometry args={[0.1, 3.2, 3.6]} />
        <meshStandardMaterial color="#14181e" emissive="#ffd68a" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

function Skywalk() {
  const len = SKYWALK.maxX - SKYWALK.minX;
  const cx = (SKYWALK.minX + SKYWALK.maxX) / 2;
  const cz = (SKYWALK.minZ + SKYWALK.maxZ) / 2;
  const bw = SKYWALK_BRIDGE.maxX - SKYWALK_BRIDGE.minX;
  const bd = SKYWALK_BRIDGE.maxZ - SKYWALK_BRIDGE.minZ;
  const bx = (SKYWALK_BRIDGE.minX + SKYWALK_BRIDGE.maxX) / 2;
  const bz = (SKYWALK_BRIDGE.minZ + SKYWALK_BRIDGE.maxZ) / 2;
  const st = STAIR_TOWER;
  const y = SKYWALK.y;
  const glass = <meshStandardMaterial color="#a9d3e6" transparent opacity={0.4} />;
  return (
    <group>
      {/* deck, glass sides and roof of the covered walkway */}
      <mesh position={[cx, y + 0.1, cz]}>
        <boxGeometry args={[len, 0.4, SKYWALK.maxZ - SKYWALK.minZ]} />
        <meshStandardMaterial color="#59616e" roughness={0.8} />
      </mesh>
      {[SKYWALK.minZ, SKYWALK.maxZ].map((z) => (
        <mesh key={z} position={[cx, y + 1.5, z]}>
          <boxGeometry args={[len, 2.4, 0.08]} />
          {glass}
        </mesh>
      ))}
      <mesh position={[cx, y + 2.8, cz]}>
        <boxGeometry args={[len, 0.2, SKYWALK.maxZ - SKYWALK.minZ + 0.4]} />
        <meshStandardMaterial color="#2c6c8f" />
      </mesh>
      {/* bridge joining the station's north wall */}
      <mesh position={[bx, y + 0.1, bz]}>
        <boxGeometry args={[bw, 0.4, bd]} />
        <meshStandardMaterial color="#59616e" roughness={0.8} />
      </mesh>
      {[SKYWALK_BRIDGE.minX, SKYWALK_BRIDGE.maxX].map((x) => (
        <mesh key={x} position={[x, y + 1.5, bz]}>
          <boxGeometry args={[0.08, 2.4, bd]} />
          {glass}
        </mesh>
      ))}
      <mesh position={[bx, y + 2.8, bz]}>
        <boxGeometry args={[bw + 0.4, 0.2, bd]} />
        <meshStandardMaterial color="#2c6c8f" />
      </mesh>
      {/* lit doorway in the station wall at deck height */}
      <mesh position={[bx, y + 1.5, SKYWALK_BRIDGE.maxZ + 0.04]}>
        <boxGeometry args={[2.4, 2.8, 0.1]} />
        <meshStandardMaterial color="#14181e" emissive="#ffd68a" emissiveIntensity={0.6} />
      </mesh>
      {/* stair tower at the plaza end with a street-level door */}
      <mesh position={[(st.minX + st.maxX) / 2, st.h / 2, (st.minZ + st.maxZ) / 2]}>
        <boxGeometry args={[st.maxX - st.minX, st.h, st.maxZ - st.minZ]} />
        <meshStandardMaterial color="#d6c9b0" roughness={0.9} />
      </mesh>
      <mesh position={[(st.minX + st.maxX) / 2, st.h + 0.15, (st.minZ + st.maxZ) / 2]}>
        <boxGeometry args={[st.maxX - st.minX + 0.4, 0.3, st.maxZ - st.minZ + 0.4]} />
        <meshStandardMaterial color="#2c6c8f" />
      </mesh>
      <mesh position={[(st.minX + st.maxX) / 2, 1.4, st.maxZ + 0.04]}>
        <boxGeometry args={[1.8, 2.8, 0.1]} />
        <meshStandardMaterial color="#14181e" emissive="#ffd68a" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[(st.minX + st.maxX) / 2, 4.2, st.maxZ + 0.04]}>
        <boxGeometry args={[2.6, 0.5, 0.1]} />
        <meshStandardMaterial color="#1b4f72" emissive="#2d86b8" emissiveIntensity={0.6} />
      </mesh>
      {SKYWALK_PILLARS.map((p) => (
        <mesh key={p.join()} position={[p[0], y / 2, p[2]]}>
          <boxGeometry args={[0.7, y, 0.7]} />
          <meshStandardMaterial color="#8a93a0" />
        </mesh>
      ))}
    </group>
  );
}

function PropMesh({ prop }: { prop: Prop }) {
  const [x, , z] = prop.position;
  switch (prop.kind) {
    case 'auto':
      return (
        <group position={[x, 0, z]} rotation={[0, prop.rotationY, 0]}>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[1.2, 1.1, 2.0]} />
            <meshStandardMaterial color="#e6b422" />
          </mesh>
          <mesh position={[0, 1.4, 0]}>
            <boxGeometry args={[1.25, 0.1, 2.0]} />
            <meshStandardMaterial color="#1c1f24" />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.0, 0.3, 1.8]} />
            <meshStandardMaterial color="#16181c" />
          </mesh>
        </group>
      );
    case 'cart-chai':
    case 'cart-vada': {
      const chai = prop.kind === 'cart-chai';
      return (
        <group position={[x, 0, z]} rotation={[0, prop.rotationY, 0]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[2.4, 1.0, 1.4]} />
            <meshStandardMaterial color={chai ? '#9c4a2a' : '#2f6b4f'} />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <boxGeometry args={[2.6, 0.08, 1.6]} />
            <meshStandardMaterial color="#d9d2c4" />
          </mesh>
          <mesh position={[0, 2.1, 0]}>
            <boxGeometry args={[2.8, 0.1, 1.9]} />
            <meshStandardMaterial color={chai ? '#e4572e' : '#efb65d'} />
          </mesh>
          {[-1.3, 1.3].map((px) => (
            <mesh key={px} position={[px, 1.15, 0.8]}>
              <boxGeometry args={[0.06, 2.0, 0.06]} />
              <meshStandardMaterial color="#444" />
            </mesh>
          ))}
          <mesh position={[0, 1.35, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.3, 10]} />
            <meshStandardMaterial color="#b9bec6" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      );
    }
    case 'bench':
      return (
        <group position={[x, 0, z]} rotation={[0, prop.rotationY, 0]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[2, 0.1, 0.5]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
          <mesh position={[0, 0.9, -0.22]}>
            <boxGeometry args={[2, 0.5, 0.06]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
        </group>
      );
    case 'stall-flower':
    case 'stall-fruit': {
      const flower = prop.kind === 'stall-flower';
      const items = flower
        ? ['#e84a8a', '#ffd23f', '#ff7a59', '#b565d9']
        : ['#e8412f', '#f4a62a', '#7bbf3a', '#f0d84a'];
      return (
        <group position={[x, 0, z]} rotation={[0, prop.rotationY, 0]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[1.3, 0.9, 0.7]} />
            <meshStandardMaterial color="#8a6a45" />
          </mesh>
          {items.map((c, i) => (
            <mesh key={c} position={[-0.45 + i * 0.3, 1.0, 0]}>
              <sphereGeometry args={[0.16, 8, 6]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
          <mesh position={[0, 2.1, 0]} rotation={[0, 0, 0.08]}>
            <cylinderGeometry args={[1.05, 1.05, 0.06, 12]} />
            <meshStandardMaterial color={flower ? '#e84a8a' : '#3b7dd8'} />
          </mesh>
          <mesh position={[0.5, 1.05, 0.3]}>
            <boxGeometry args={[0.05, 2.1, 0.05]} />
            <meshStandardMaterial color="#555" />
          </mesh>
        </group>
      );
    }
    case 'bus-stop':
      return (
        <group position={[x, 0, z]} rotation={[0, prop.rotationY, 0]}>
          <mesh position={[0, 2.5, 0]}>
            <boxGeometry args={[2.3, 0.12, 0.9]} />
            <meshStandardMaterial color="#c0392b" />
          </mesh>
          {[-1.05, 1.05].map((px) => (
            <mesh key={px} position={[px, 1.25, 0]}>
              <boxGeometry args={[0.08, 2.5, 0.08]} />
              <meshStandardMaterial color="#444" />
            </mesh>
          ))}
          <mesh position={[0, 1.3, -0.4]}>
            <boxGeometry args={[2.1, 1.8, 0.05]} />
            <meshStandardMaterial color="#9fc8dc" transparent opacity={0.5} />
          </mesh>
          <mesh position={[0, 0.5, -0.1]}>
            <boxGeometry args={[1.8, 0.08, 0.4]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
        </group>
      );
    case 'bin':
      return (
        <mesh position={[x, 0.45, z]}>
          <cylinderGeometry args={[0.28, 0.24, 0.9, 10]} />
          <meshStandardMaterial color="#2f6b4f" />
        </mesh>
      );
    default:
      return (
        <group position={[x, 0, z]}>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[1.6, 0.8, 1.6]} />
            <meshStandardMaterial color="#5d564c" />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <icosahedronGeometry args={[0.9, 0]} />
            <meshStandardMaterial color="#2f6b3f" flatShading />
          </mesh>
        </group>
      );
  }
}

/** Procedural bull-and-bear sculpture: two stylised animals squaring up on a pedestal. */
function Sculpture() {
  const bronze = '#a07a3a';
  return (
    <group position={[SCULPTURE.x, 0, SCULPTURE.z]}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3.2, 1.0, 3.2]} />
        <meshStandardMaterial color="#4a4f57" roughness={0.8} />
      </mesh>
      {/* bull, left */}
      <group position={[-0.8, 1.0, 0]} rotation={[0, 0.3, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.3, 0.8, 0.7]} />
          <meshStandardMaterial color={bronze} metalness={0.6} roughness={0.35} flatShading />
        </mesh>
        <mesh position={[0.75, 0.85, 0]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color={bronze} metalness={0.6} roughness={0.35} flatShading />
        </mesh>
        {[0.35, -0.35].map((hz) => (
          <mesh key={hz} position={[1.0, 1.2, hz]} rotation={[0, 0, 0.5]}>
            <coneGeometry args={[0.08, 0.5, 5]} />
            <meshStandardMaterial color="#e9e2d0" />
          </mesh>
        ))}
      </group>
      {/* bear, right, rearing */}
      <group position={[0.9, 1.0, 0]} rotation={[0, -0.3, 0]}>
        <mesh position={[0, 0.9, 0]} rotation={[0, 0, 0.35]}>
          <boxGeometry args={[0.8, 1.5, 0.7]} />
          <meshStandardMaterial color="#6e6a62" metalness={0.5} roughness={0.4} flatShading />
        </mesh>
        <mesh position={[-0.25, 1.8, 0]}>
          <boxGeometry args={[0.55, 0.5, 0.5]} />
          <meshStandardMaterial color="#6e6a62" metalness={0.5} roughness={0.4} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/** The glass tower: tall, with a lit entrance and a blinking beacon. Windows follow the clock. */
function Tower({
  materialRef,
  beacon,
}: {
  materialRef: (m: MeshStandardMaterial | null) => void;
  beacon: React.RefObject<Mesh | null>;
}) {
  const texture = useMemo(() => makeWindowTexture(), []);
  const geometry = useMemo(
    () =>
      makeBuildingGeometry({
        x: 0,
        z: 0,
        w: TOWER.w,
        d: TOWER.d,
        h: TOWER.h,
        uOffset: 0.31,
        vOffset: 0.12,
        tower: true,
      }),
    [],
  );
  useEffect(
    () => () => {
      texture.dispose();
      geometry.dispose();
    },
    [texture, geometry],
  );
  return (
    <group position={[TOWER.x, 0, TOWER.z]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          ref={materialRef}
          color="#12303a"
          roughness={0.2}
          metalness={0.65}
          emissive="#bff4f8"
          emissiveMap={texture}
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* glowing entrance */}
      <mesh position={[0, 2.4, TOWER.d / 2 + 0.05]}>
        <boxGeometry args={[4.4, 4.8, 0.2]} />
        <meshStandardMaterial color="#ffe9b8" emissive="#ffd68a" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0, 5.3, TOWER.d / 2 + 0.9]}>
        <boxGeometry args={[7, 0.2, 2.2]} />
        <meshStandardMaterial color="#222c36" />
      </mesh>
      <mesh position={[0, TOWER.h + 1.5, 0]}>
        <boxGeometry args={[0.2, 3, 0.2]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh ref={beacon} position={[0, TOWER.h + 3.2, 0]}>
        <sphereGeometry args={[0.4, 12, 12]} />
        <meshStandardMaterial color="#ff4d3a" emissive="#ff4d3a" emissiveIntensity={1} />
      </mesh>
    </group>
  );
}

export default function DistrictScene() {
  const spawnAnchor = useGameStore((s) => s.spawnAnchor);
  const anchor = ANCHORS.find((a) => a.id === spawnAnchor) ?? ANCHORS[0]!;
  const spawn = useMemo(
    () => ({ position: anchor.position, rotationY: anchor.rotationY }),
    // The spawn is read once per visit; later anchor changes must not teleport the player.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const towerMaterial = useRef<MeshStandardMaterial | null>(null);
  const lampMaterials = useRef<MeshStandardMaterial[]>([]);
  const beacon = useRef<Mesh>(null);

  useEffect(
    () =>
      registerInteractable({
        id: 'tower-door',
        position: DOOR_POSITION,
        radius: 6.5,
        verb: t('district.door.verb'),
        label: t('district.door.label'),
        onInteract: () => void enterTower(),
      }),
    [],
  );

  useEffect(() => {
    const offs = EGGS.map((egg) =>
      registerInteractable({
        id: `egg-${egg.id}`,
        position: egg.position,
        radius: egg.radius,
        verb: t('district.eggs.verb'),
        label: t('district.eggs.label'),
        onInteract: () => {
          toast(t(`district.eggs.${egg.id}`));
          const r = findEgg(egg.id);
          if (r.isNew) {
            recordStats({ eggs: r.count });
            toast(t('bingo.progress', { n: r.count }), 'success');
            if (r.all) toast(t('bingo.all'), 'success');
            else if (r.rowDone) toast(t('bingo.row'), 'success');
          }
        },
      }),
    );
    return () => offs.forEach((off) => off());
  }, []);

  useFrame((state) => {
    const glow = glowFactor(getWorldHours());
    if (towerMaterial.current) towerMaterial.current.emissiveIntensity = 0.3 + 1.5 * glow;
    for (const m of lampMaterials.current) m.emissiveIntensity = 0.15 + 2.4 * glow;
    if (beacon.current) {
      const blink = Math.sin(state.clock.elapsedTime * 2.4) > 0.2 ? 1 : 0.15;
      (beacon.current.material as MeshStandardMaterial).emissiveIntensity = 0.4 + 2.2 * blink;
    }
  });

  return (
    <>
      <SkyRig fogNear={70} fogFar={230} stars />
      <Ground />
      <StationBuilding />
      <Skywalk />
      <Sculpture />
      <Tower
        materialRef={(m) => {
          towerMaterial.current = m;
        }}
        beacon={beacon}
      />

      <DistrictBuildings />
      <Lawn />
      <Trees />
      <Traffic />
      <Pigeons />
      <Whistle />
      <Bunting />
      <Lanterns />
      <Railing />
      <Puddles />
      <StationBoard />

      {PROPS.map((p, i) => (
        <PropMesh key={i} prop={p} />
      ))}

      {LAMPS.map((p, i) => (
        <group key={i} position={[p[0], 0, p[2]]}>
          <mesh position={[0, 2.2, 0]}>
            <boxGeometry args={[0.12, 4.4, 0.12]} />
            <meshStandardMaterial color="#2a313b" />
          </mesh>
          <mesh position={[0, 4.5, 0]}>
            <sphereGeometry args={[0.28, 10, 8]} />
            <meshStandardMaterial
              ref={(m) => {
                if (m) lampMaterials.current[i] = m;
              }}
              color="#fff2cc"
              emissive="#ffd98a"
              emissiveIntensity={0}
            />
          </mesh>
        </group>
      ))}

      <NpcLayer npcs={NPCS} outdoor />
      <PlayerController spawn={spawn} colliders={COLLIDERS} bounds={BOUNDS} />
    </>
  );
}

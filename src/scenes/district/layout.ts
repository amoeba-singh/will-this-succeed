import type { AABB, MapDef, SceneAnchor, Vec3 } from '@/contracts';
import { seededRandom } from '@/scenes/landing/skyline';
import { NPC_POIS } from './npcs';

/**
 * Layout of the Goregaon district (A-08). Pure data, invented geography: nothing here depicts a
 * real place. Metres, Y up. The glass tower stands at the far end of a plaza; the station exit is
 * at the left (west); the visitor arrives on the station forecourt and walks toward the lights.
 */
export const BOUNDS: [number, number, number, number] = [-52, -46, 52, 40];

const box = (minX: number, minZ: number, maxX: number, maxZ: number, height = 4): AABB => ({
  min: [minX, 0, minZ],
  max: [maxX, height, maxZ],
});

export const TOWER = { x: 0, z: -30, w: 15, d: 15, h: 78 } as const;
export const DOOR_POSITION: Vec3 = [0, 0, TOWER.z + TOWER.d / 2 + 0.6];

export const STATION = { minX: -50, maxX: -36, minZ: 10, maxZ: 30 } as const;
export const SCULPTURE = { x: 0, z: -8 } as const;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [-30, 0, 13], rotationY: 2.43 },
  { id: 'from-train', position: [-30, 0, 13], rotationY: 2.43 },
  { id: 'tower-door', position: [0, 0, DOOR_POSITION[2] + 2.2], rotationY: Math.PI },
];

export interface Prop {
  kind:
    | 'cart-chai'
    | 'cart-vada'
    | 'auto'
    | 'bench'
    | 'planter'
    | 'stall-flower'
    | 'stall-fruit'
    | 'bus-stop'
    | 'bin';
  position: Vec3;
  rotationY: number;
}

export const PROPS: Prop[] = [
  { kind: 'cart-chai', position: [11, 0, -10], rotationY: -0.4 },
  { kind: 'cart-vada', position: [-13, 0, -12], rotationY: 0.5 },
  { kind: 'auto', position: [-20, 0, 22], rotationY: 0.1 },
  { kind: 'auto', position: [-16.5, 0, 22.4], rotationY: -0.05 },
  { kind: 'auto', position: [-13, 0, 21.8], rotationY: 0.12 },
  { kind: 'bench', position: [-6, 0, -17], rotationY: 0 },
  { kind: 'bench', position: [6, 0, -17], rotationY: 0 },
  { kind: 'planter', position: [-9, 0, -22], rotationY: 0 },
  { kind: 'planter', position: [9, 0, -22], rotationY: 0 },
  { kind: 'stall-flower', position: [-2, 0, 14], rotationY: 0 },
  { kind: 'stall-fruit', position: [-9, 0, 18.5], rotationY: 0.2 },
  { kind: 'bus-stop', position: [24, 0, 21.2], rotationY: 0 },
  { kind: 'bin', position: [-6.4, 0, -14.6], rotationY: 0 },
  { kind: 'bin', position: [6.4, 0, -14.6], rotationY: 0 },
  { kind: 'bin', position: [-24.5, 0, 9.5], rotationY: 0 },
  { kind: 'bin', position: [13, 0, 6.5], rotationY: 0 },
];

/** Street lamps along the main walk from the station to the tower. */
export const LAMPS: Vec3[] = [
  [-27, 0, 5],
  [-20, 0, 1],
  [-13, 0, -3],
  [-6, 0, -12],
  [6, 0, -12],
  [-6, 0, 0],
  [6, 0, 0],
  [-6, 0, 12],
  [6, 0, 12],
  [-34, 0, 5],
];

export type BlockStyle = 'apartment' | 'office' | 'heritage' | 'mall' | 'construction';

export interface Block {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  style: BlockStyle;
  /** Which way the main face looks (towards the plaza). */
  facing: 'north' | 'south' | 'east' | 'west';
}

/**
 * Invented buildings ringing the district. Deterministic. Each side of the district has its own
 * character so the view from the station is not a wall of glass slabs like the tower:
 * low apartments and old houses on the station side, shops and old buildings along the road,
 * offices and a building site behind the tower.
 */
export function makeBlocks(seed = 41): Block[] {
  const rand = seededRandom(seed);
  const blocks: Block[] = [];
  const place = (
    x: number,
    z: number,
    hMin: number,
    hMax: number,
    styles: BlockStyle[],
    facing: Block['facing'],
  ) => {
    const w = 6 + rand() * 6;
    const d = 6 + rand() * 6;
    const style = styles[Math.floor(rand() * styles.length)]!;
    blocks.push({ x, z, w, d, h: hMin + rand() * (hMax - hMin), style, facing });
    return w;
  };
  // north row behind the tower: offices and a building site
  for (let x = -50; x < 50;)
    x += place(x + 4, -42, 22, 46, ['office', 'office', 'construction', 'mall'], 'south') + 1.2;
  // east side: mixed homes and offices
  for (let z = -36; z < 34;)
    z += place(46, z + 4, 12, 30, ['apartment', 'office', 'apartment', 'heritage'], 'west') + 1.2;
  // south row, beyond the road: shops and old buildings
  for (let x = -26; x < 50;)
    x += place(x + 4, 37, 8, 16, ['mall', 'heritage', 'apartment', 'mall'], 'north') + 1.2;
  // west side beyond the plaza, above the station: low homes and old houses
  for (let z = -36; z < 6;)
    z +=
      place(-47, z + 4, 8, 19, ['apartment', 'apartment', 'heritage', 'construction'], 'east') +
      1.2;
  return blocks;
}

export function blockCollider(b: Block): AABB {
  return box(b.x - b.w / 2, b.z - b.d / 2, b.x + b.w / 2, b.z + b.d / 2, b.h);
}

const PROP_FOOTPRINT: Record<Prop['kind'], [number, number]> = {
  'cart-chai': [1.4, 0.9],
  'cart-vada': [1.4, 0.9],
  auto: [1.3, 2.2],
  bench: [1.1, 0.35],
  planter: [1.0, 1.0],
  'stall-flower': [1.3, 0.8],
  'stall-fruit': [1.4, 0.9],
  'bus-stop': [2.3, 0.8],
  bin: [0.35, 0.35],
};

export function propCollider(p: Prop): AABB {
  const [hw, hd] = PROP_FOOTPRINT[p.kind];
  return box(p.position[0] - hw, p.position[2] - hd, p.position[0] + hw, p.position[2] + hd, 1.6);
}

/**
 * An elevated walkway from the station toward the plaza. The deck is above head height.
 * West end: a bridge joins the station's north wall (a lit door on the upper floor).
 * East end: it runs into a stair tower with a door at street level.
 */
export const SKYWALK = { minX: -36, maxX: -20, minZ: 4.5, maxZ: 7.5, y: 5.4 } as const;
export const SKYWALK_BRIDGE = { minX: -39, maxX: -36, minZ: 4.5, maxZ: 10, y: SKYWALK.y } as const;
export const STAIR_TOWER = { minX: -20, maxX: -16.5, minZ: 4.5, maxZ: 7.5, h: 6.4 } as const;
export const SKYWALK_PILLARS: Vec3[] = [
  [-37.5, 0, 5.2],
  [-31, 0, 4.2],
  [-31, 0, 7.8],
  [-25, 0, 4.2],
  [-25, 0, 7.8],
];

/** Trees in the plaza, along the walks and on the lawn. Trunks block a little; canopies do not. */
export const TREES: Vec3[] = [
  [-34, 0, -2],
  [-28, 0, -4.5],
  [-22, 0, -5],
  [-16.5, 0, -8],
  [-12, 0, -26],
  [12, 0, -26],
  [-17, 0, -20],
  [-20, 0, -13],
  [16, 0, -4],
  [19, 0, -13],
  [16.5, 0, -20],
  [20, 0, -27],
  [4, 0, 11],
  [10, 0, 11],
  [14, 0, 16],
  [6, 0, 18],
  [-12, 0, 8],
  [-24, 0, 14],
  [-23, 0, 18],
  [24, 0, 10],
  [28, 0, 2],
  [26, 0, -8],
  [24, 0, -21],
];

/** A kerb railing keeps people off the road, where the traffic runs. */
export const ROAD = { minZ: 24.6, maxZ: 33.6, laneEast: 27.6, laneWest: 31.4 } as const;
export const LAWN = { minX: 2, maxX: 17, minZ: 9, maxZ: 20 } as const;

/** Rain puddles: flat discs on open ground (x, z, radius). Visual only, never colliders. */
export const PUDDLES: readonly [number, number, number][] = [
  [-33, 18.5, 1.6],
  [-24, 8.5, 1.2],
  [-10, 3.5, 1.4],
  [2.5, 0.5, 1.7],
  [-4, -14.5, 1.3],
  [12, -16, 1.5],
];

export const COLLIDERS: AABB[] = [
  ...SKYWALK_PILLARS.map((p) => box(p[0] - 0.35, p[2] - 0.35, p[0] + 0.35, p[2] + 0.35, SKYWALK.y)),
  box(STAIR_TOWER.minX, STAIR_TOWER.minZ, STAIR_TOWER.maxX, STAIR_TOWER.maxZ, STAIR_TOWER.h),
  ...TREES.map((p) => box(p[0] - 0.4, p[2] - 0.4, p[0] + 0.4, p[2] + 0.4, 3)),
  box(BOUNDS[0], ROAD.minZ, BOUNDS[2], ROAD.minZ + 0.5, 1.2),
  // glass tower, station building, sculpture pedestal
  box(
    TOWER.x - TOWER.w / 2,
    TOWER.z - TOWER.d / 2,
    TOWER.x + TOWER.w / 2,
    TOWER.z + TOWER.d / 2,
    TOWER.h,
  ),
  box(STATION.minX, STATION.minZ, STATION.maxX, STATION.maxZ, 9),
  box(SCULPTURE.x - 1.6, SCULPTURE.z - 1.6, SCULPTURE.x + 1.6, SCULPTURE.z + 1.6, 3),
  ...PROPS.map(propCollider),
  ...makeBlocks().map(blockCollider),
];

export const MAP: MapDef = {
  bounds: BOUNDS,
  walls: COLLIDERS,
  pois: [
    { id: 'tower-door', label: 'Glass tower', position: DOOR_POSITION, kind: 'door' },
    { id: 'station', label: 'Station', position: [-38, 0, 14], kind: 'landmark' },
    {
      id: 'sculpture',
      label: 'Bull and bear',
      position: [SCULPTURE.x, 0, SCULPTURE.z],
      kind: 'landmark',
    },
    { id: 'chai', label: 'Chai cart', position: [11, 0, -10], kind: 'landmark' },
    { id: 'skywalk', label: 'Skywalk', position: [-28, 0, 6], kind: 'landmark' },
    { id: 'park', label: 'Lawn', position: [9.5, 0, 14.5], kind: 'landmark' },
    { id: 'bus-stop', label: 'Bus stop', position: [24, 0, 21.2], kind: 'landmark' },
    ...NPC_POIS,
  ],
};

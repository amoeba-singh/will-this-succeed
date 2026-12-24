import type { AABB, MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/**
 * Roof Hall of Fame (D-07). An open-air terrace: eight square pillars ("pods"), four plaques on each
 * (one per face), a lift tower at the front, a Closing Bell, a time capsule, an awards wall and a
 * telescope for the constellation. The deck has no ceiling.
 */
export const SIZE = { width: 30, depth: 22, height: 1.1 } as const;
export const LIFT_X = 9;
export const FACES_PER_PILLAR = 4;
export const PILLAR_COLUMNS = [-10.5, -3.5, 3.5, 10.5] as const;
export const PILLAR_ROWS = [-6.5, -0.5] as const;
export const PILLAR_SIZE = 1.0;
export const PLAQUE_SLOTS = PILLAR_COLUMNS.length * PILLAR_ROWS.length * FACES_PER_PILLAR;

/** Lift tower on the front edge. */
export const TOWER = { x: LIFT_X, z: SIZE.depth / 2 - 1, w: 4.2, d: 2, h: 3.4 };

export const BELL_FRAME = { x: 0, z: 6.5, w: 3.4, d: 0.8 };
export const CAPSULE = { x: -11, z: 7 };
export const AWARDS_WALL = { x: 0, z: -SIZE.depth / 2 + 0.55, w: 14, h: 3.2 };
export const TELESCOPE = { x: -5.5, z: 6.5 };
/** Pedestal for the explorer's trophy (batch bingo prize). */
export const TROPHY = { x: 5.5, z: 6.5 };

export interface PlaqueSlot {
  index: number;
  pillar: number;
  face: number;
  /** Centre of the pillar. */
  centre: [number, number];
  /** Where the plaque sits (centre of the face, at 1.7 m). */
  position: [number, number, number];
  /** Yaw of the plaque so it faces outwards. */
  plaqueYaw: number;
  /** Where the player stands to read it, and the yaw that faces the plaque. */
  stand: [number, number];
  standYaw: number;
}

/** Faces: 0 looks +z, 1 looks -z, 2 looks +x, 3 looks -x. */
const FACE_DIR: [number, number][] = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
];

export function plaqueSlot(index: number): PlaqueSlot {
  const pillar = Math.floor(index / FACES_PER_PILLAR);
  const face = index % FACES_PER_PILLAR;
  const cols = PILLAR_COLUMNS.length;
  const cx = PILLAR_COLUMNS[pillar % cols]!;
  const cz = PILLAR_ROWS[Math.floor(pillar / cols)]!;
  const [dx, dz] = FACE_DIR[face]!;
  const half = PILLAR_SIZE / 2;
  return {
    index,
    pillar,
    face,
    centre: [cx, cz],
    position: [cx + dx * (half + 0.02), 1.7, cz + dz * (half + 0.02)],
    plaqueYaw: Math.atan2(dx, dz),
    stand: [cx + dx * 1.6, cz + dz * 1.6],
    // The player looks back at the plaque: the opposite direction.
    standYaw: Math.atan2(-dx, -dz),
  };
}

export const SLOTS: PlaqueSlot[] = Array.from({ length: PLAQUE_SLOTS }, (_, i) => plaqueSlot(i));

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, TOWER.z - 3.2], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, TOWER.z - 3.2], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, TOWER.z - 2.2], rotationY: Math.PI },
];

/** Long garden beds along the side parapets (x, z, width, depth). Trees and flowers grow in them. */
export const PLANTERS: readonly [number, number, number, number][] = [
  [-14.2, 0, 1.2, 16],
  [14.2, 0, 1.2, 16],
];
/** Where the trees stand in the beds (x, z). */
export const GARDEN_TREES: readonly [number, number][] = [
  [-14.2, -7],
  [-14.2, 0],
  [-14.2, 7],
  [14.2, -7],
  [14.2, 0],
  [14.2, 7],
];
/** Benches facing into the garden (x, z, rotationY). */
export const BENCHES: readonly [number, number, number][] = [
  [-12.2, 3.6, Math.PI / 2],
  [12.2, 3.6, -Math.PI / 2],
];

const BASE_COLLIDERS: AABB[] = [
  ...wallColliders(SIZE),
  boxAt(TOWER.x, TOWER.z, TOWER.w, TOWER.d, TOWER.h),
  ...PILLAR_ROWS.flatMap((z) =>
    PILLAR_COLUMNS.map((x) => boxAt(x, z, PILLAR_SIZE, PILLAR_SIZE, 3)),
  ),
  boxAt(BELL_FRAME.x, BELL_FRAME.z, BELL_FRAME.w, BELL_FRAME.d, 3),
  boxAt(CAPSULE.x, CAPSULE.z, 1.0, 1.0, 1.1),
  boxAt(TELESCOPE.x, TELESCOPE.z, 0.9, 0.9, 1.4),
  boxAt(TROPHY.x, TROPHY.z, 0.9, 0.9, 1.1),
  boxAt(AWARDS_WALL.x, AWARDS_WALL.z, AWARDS_WALL.w, 0.5, AWARDS_WALL.h),
];

/** The terrace cafe cart: a coffee machine and fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS: AABB[] = [
  ...BASE_COLLIDERS,
  ...PLANTERS.map(([x, z, w, d]) => boxAt(x, z, w, d, 0.6)),
  ...BENCHES.map(([x, z, r]) =>
    boxAt(x, z, Math.abs(Math.sin(r)) > 0.5 ? 0.6 : 2, Math.abs(Math.sin(r)) > 0.5 ? 2 : 0.6, 0.6),
  ),
  pantryCollider(PANTRY),
];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, TOWER.z - 2.2], kind: 'door' },
    {
      id: 'bell',
      label: 'Closing Bell',
      position: [BELL_FRAME.x, 0, BELL_FRAME.z],
      kind: 'landmark',
    },
    { id: 'capsule', label: 'Time capsule', position: [CAPSULE.x, 0, CAPSULE.z], kind: 'activity' },
    {
      id: 'awards',
      label: 'Awards wall',
      position: [AWARDS_WALL.x, 0, AWARDS_WALL.z + 1.5],
      kind: 'activity',
    },
    {
      id: 'telescope',
      label: 'Constellation',
      position: [TELESCOPE.x, 0, TELESCOPE.z],
      kind: 'activity',
    },
  ],
};

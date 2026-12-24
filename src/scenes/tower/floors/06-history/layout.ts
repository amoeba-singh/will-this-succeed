import type { MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** History Gallery (floor 6). Invented gallery: three era panels on the back wall and a timeline table. */
export const SIZE = { width: 26, depth: 16, height: 6 } as const;
export const LIFT_X = 7;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 5.4], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 5.4], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 6.6], rotationY: Math.PI },
  { id: 'timeline', position: [0, 0, 1.2], rotationY: Math.PI },
];

export const TABLE = { x: 0, z: -1.2, w: 4.4, d: 1.6, h: 1.0 };
/** Era panels along the back wall: [x, panel colour]. */
export const PANELS: [number, string][] = [
  [-7.5, '#e4572e'],
  [0, '#4c8bf5'],
  [7.5, '#3fa796'],
];
/** Benches in the middle of the room: [x, z]. */
export const BENCHES: [number, number][] = [
  [-6, 2.5],
  [-9, 2.5],
];

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(TABLE.x, TABLE.z, TABLE.w, TABLE.d, TABLE.h),
  ...BENCHES.map(([x, z]) => boxAt(x, z, 2, 0.8, 0.5)),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 6.6], kind: 'door' },
    { id: 'timeline', label: 'History Gallery', position: [TABLE.x, 0, TABLE.z], kind: 'activity' },
  ],
};

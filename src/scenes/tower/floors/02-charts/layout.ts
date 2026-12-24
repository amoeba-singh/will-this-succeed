import type { MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Chart Academy (floor 2). Invented trading-school classroom: giant candle wall, a chart table, study desks. */
export const SIZE = { width: 26, depth: 16, height: 6 } as const;
export const LIFT_X = 6;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 5], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 5], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 6.2], rotationY: Math.PI },
  { id: 'table', position: [0, 0, 1.6], rotationY: Math.PI },
];

/** The big chart table the player studies at. */
export const TABLE = { x: 0, z: -0.8, w: 5, d: 1.6, h: 1.0 };

/** Study desks along the left wall: [x, z]. */
export const DESKS: [number, number][] = [
  [-9, -4.5],
  [-9, -1.5],
  [-9, 1.5],
];

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(TABLE.x, TABLE.z, TABLE.w, TABLE.d, TABLE.h),
  ...DESKS.map(([x, z]) => boxAt(x, z, 2.2, 1.1, 1.0)),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 6.2], kind: 'door' },
    { id: 'table', label: 'Chart Academy', position: [TABLE.x, 0, TABLE.z], kind: 'activity' },
  ],
};

import type { MapDef, SceneAnchor } from '@/contracts';
import { NPC_POIS } from './npcs';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Chai Lounge (floor 7). Invented cosy lounge: sofas, a chai counter, a vending machine, a memory table. */
export const SIZE = { width: 24, depth: 16, height: 5.2 } as const;
export const LIFT_X = 6;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 5.4], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 5.4], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 6.6], rotationY: Math.PI },
  { id: 'table', position: [0, 0, 2.2], rotationY: Math.PI },
];

/** The low round table in the middle, where the memories live. */
export const TABLE = { x: 0, z: -0.5, r: 1.3, h: 0.6 };
/** Sofas around the table: [x, z, width, depth]. */
export const SOFAS: [number, number, number, number][] = [
  [-4.5, -0.5, 1.2, 3],
  [4.5, -0.5, 1.2, 3],
  [0, -4, 3.2, 1.2],
];
export const COUNTER = { x: -8, z: -5.5, w: 5, d: 1.4, h: 1.1 };
export const VENDING = { x: 10.6, z: -3, w: 1.2, d: 1.0, h: 2.1 };

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(TABLE.x, TABLE.z, TABLE.r * 2, TABLE.r * 2, TABLE.h),
  ...SOFAS.map(([x, z, w, d]) => boxAt(x, z, w, d, 0.9)),
  boxAt(COUNTER.x, COUNTER.z, COUNTER.w, COUNTER.d, COUNTER.h),
  boxAt(VENDING.x, VENDING.z, VENDING.w, VENDING.d, VENDING.h),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 6.6], kind: 'door' },
    { id: 'table', label: 'Chai Lounge', position: [TABLE.x, 0, TABLE.z], kind: 'activity' },
    ...NPC_POIS,
  ],
};

import type { MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Chaos Floor (floor 5). Invented arcade: a big central cabinet, a row of machines, neon, meme-chart frames. */
export const SIZE = { width: 26, depth: 18, height: 6 } as const;
export const LIFT_X = 7;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 6.4], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 6.4], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 7.6], rotationY: Math.PI },
  { id: 'cabinet', position: [0, 0, 1.4], rotationY: Math.PI },
];

/** The big central cabinet that opens the games hub. */
export const CABINET = { x: 0, z: -2, w: 3.2, d: 1.6, h: 2.6 };

/** A row of smaller machines along the left wall: [x, z]. */
export const MACHINES: [number, number][] = [
  [-11.2, -6],
  [-11.2, -3.5],
  [-11.2, -1],
  [-11.2, 1.5],
  [-11.2, 4],
];

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(CABINET.x, CABINET.z, CABINET.w, CABINET.d, CABINET.h),
  ...MACHINES.map(([x, z]) => boxAt(x, z, 1.4, 1.4, 2.2)),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 7.6], kind: 'door' },
    { id: 'cabinet', label: 'Chaos Arcade', position: [CABINET.x, 0, CABINET.z], kind: 'activity' },
  ],
};

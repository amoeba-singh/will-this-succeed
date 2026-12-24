import type { MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Quiz Arena (floor 1). Invented game-show studio: stage at the back, audience gallery on the sides. */
export const SIZE = { width: 28, depth: 18, height: 6.5 } as const;
export const LIFT_X = 6;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 5.4], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 5.4], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 6.6], rotationY: Math.PI },
  { id: 'podium', position: [0, 0, 0.2], rotationY: Math.PI },
];

export const STAGE = { x: 0, z: -6, w: 14, d: 5, h: 0.7 };
export const PODIUM = { x: 0, z: -0.6 };

/** Tiered audience blocks on both sides: [centre x, centre z, width, depth, height]. */
export const SEATING: [number, number, number, number, number][] = [
  [-10.5, -1, 3.2, 8, 0.5],
  [-12.2, -1, 2.0, 8, 1.0],
  [10.5, -1, 3.2, 8, 0.5],
  [12.2, -1, 2.0, 8, 1.0],
];

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(STAGE.x, STAGE.z, STAGE.w, STAGE.d, STAGE.h),
  boxAt(PODIUM.x, PODIUM.z, 1.6, 1.0, 1.1),
  ...SEATING.map(([x, z, w, d, h]) => boxAt(x, z, w, d, h)),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 6.6], kind: 'door' },
    { id: 'podium', label: 'Quiz Arena', position: [PODIUM.x, 0, PODIUM.z], kind: 'activity' },
  ],
};

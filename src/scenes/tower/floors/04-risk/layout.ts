import type { MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Risk Lab (floor 4). Invented lab: payoff relief on the back wall, a diversification tank, a console. */
export const SIZE = { width: 26, depth: 18, height: 6.5 } as const;
export const LIFT_X = 7;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 6.4], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 6.4], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 7.6], rotationY: Math.PI },
  { id: 'console', position: [0, 0, 1.4], rotationY: Math.PI },
];

export const CONSOLE = { x: 0, z: -1.5, w: 4.2, d: 1.4, h: 1.05 };
export const TANK = { x: -8, z: -1, r: 1.6 };
/** Payoff relief strip along the back wall. */
export const RELIEF = { z: -SIZE.depth / 2 + 0.7, width: 22, depth: 1.0, maxHeight: 2.6 };

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(CONSOLE.x, CONSOLE.z, CONSOLE.w, CONSOLE.d, CONSOLE.h),
  boxAt(TANK.x, TANK.z, TANK.r * 2, TANK.r * 2, 2.6),
  boxAt(0, RELIEF.z, RELIEF.width, RELIEF.depth, RELIEF.maxHeight),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 7.6], kind: 'door' },
    { id: 'console', label: 'Risk Lab', position: [CONSOLE.x, 0, CONSOLE.z], kind: 'activity' },
  ],
};

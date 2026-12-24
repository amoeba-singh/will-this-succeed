import type { MapDef, SceneAnchor } from '@/contracts';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Trading Floor (floor 3), the hero floor. Invented dealing room: ticker wall, desk clusters, a bell. */
export const SIZE = { width: 32, depth: 20, height: 7.5 } as const;
export const LIFT_X = 9;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [LIFT_X, 0, 7.4], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, 7.4], rotationY: Math.PI },
  { id: 'lift', position: [LIFT_X, 0, 8.6], rotationY: Math.PI },
  { id: 'terminal', position: [0, 0, -0.6], rotationY: Math.PI },
  { id: 'bell', position: [-5, 0, 5], rotationY: Math.PI },
];

/** The F&O terminal desk in the middle of the floor. */
export const TERMINAL = { x: 0, z: -4, w: 5.5, d: 1.5, h: 1.05 };
/** The brass bell on its stand. */
export const BELL = { x: -6, z: 5 };

/** Desk clusters: [centre x, centre z, width, depth]. */
export const CLUSTERS: [number, number, number, number][] = [
  [-11, -5, 5.5, 2.6],
  [11, -5, 5.5, 2.6],
  [-11, 1, 5.5, 2.6],
  [11, 1, 5.5, 2.6],
];

const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(TERMINAL.x, TERMINAL.z, TERMINAL.w, TERMINAL.d, TERMINAL.h),
  boxAt(BELL.x, BELL.z, 1.0, 1.0, 1.4),
  ...CLUSTERS.map(([x, z, w, d]) => boxAt(x, z, w, d, 1.0)),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, 8.6], kind: 'door' },
    {
      id: 'terminal',
      label: 'Mock F&O Desk',
      position: [TERMINAL.x, 0, TERMINAL.z],
      kind: 'activity',
    },
    { id: 'bell', label: 'Closing bell', position: [BELL.x, 0, BELL.z], kind: 'activity' },
  ],
};

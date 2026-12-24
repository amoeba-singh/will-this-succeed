import type { MapDef, SceneAnchor } from '@/contracts';
import { NPC_POIS } from './npcs';
import { findPantrySpot, pantryCollider } from '../../shell/pantryLayout';
import { boxAt, roomBounds, wallColliders } from '../../shell/roomKit';

/** Lobby (floor G). Invented atrium: reception, directory wall, lift on the back wall, street door in front. */
export const SIZE = { width: 24, depth: 16, height: 4.6 } as const;
export const LIFT_X = 6;

export const ANCHORS: SceneAnchor[] = [
  { id: 'spawn', position: [0, 0, 5.2], rotationY: Math.PI },
  { id: 'from-district', position: [0, 0, 5.2], rotationY: Math.PI },
  { id: 'from-lift', position: [LIFT_X, 0, -5.2], rotationY: 0 },
  { id: 'lift', position: [LIFT_X, 0, -6.4], rotationY: 0 },
  { id: 'exit', position: [0, 0, 7.2], rotationY: Math.PI },
];

export const RECEPTION = { x: -5, z: -2, w: 5, d: 1.3 };
export const KIOSK = { x: 10.9, z: 1.5, w: 0.8, d: 1.2, h: 1.9 };
const BASE_COLLIDERS = [
  ...wallColliders(SIZE),
  boxAt(RECEPTION.x, RECEPTION.z, RECEPTION.w, RECEPTION.d, 1.1),
  boxAt(-9, 4.5, 1.2, 1.2, 1.4),
  boxAt(9, 4.5, 1.2, 1.2, 1.4),
  boxAt(KIOSK.x, KIOSK.z, KIOSK.w, KIOSK.d, KIOSK.h),
];

/** Every floor has a pantry: a coffee machine and a fruit counter on the first free wall slot. */
export const PANTRY = findPantrySpot(SIZE, BASE_COLLIDERS, ANCHORS);
export const COLLIDERS = [...BASE_COLLIDERS, pantryCollider(PANTRY)];

export const MAP: MapDef = {
  bounds: roomBounds(SIZE),
  walls: COLLIDERS,
  pois: [
    { id: 'lift', label: 'Lift', position: [LIFT_X, 0, -6.4], kind: 'door' },
    { id: 'exit', label: 'Street exit', position: [0, 0, 7.2], kind: 'door' },
    {
      id: 'reception',
      label: 'Reception',
      position: [RECEPTION.x, 0, RECEPTION.z],
      kind: 'landmark',
    },
    {
      id: 'kiosk',
      label: 'Passport kiosk',
      position: [KIOSK.x - 1.4, 0, KIOSK.z],
      kind: 'activity',
    },
    ...NPC_POIS,
  ],
};

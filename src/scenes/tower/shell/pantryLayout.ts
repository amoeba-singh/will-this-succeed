import type { AABB, SceneAnchor } from '@/contracts';
import { boxAt, type RoomSize } from './roomKit';

/**
 * The pantry (coffee machine and fruit counter) that every floor has. Each floor asks
 * `findPantrySpot` for a free wall slot, so adding it never collides with that floor's own props.
 * Pure and tested.
 */
export interface PantrySpot {
  x: number;
  z: number;
  /** Rotation about Y so the counter faces into the room. 0 = faces +z. */
  rotationY: number;
}

export const PANTRY_LENGTH = 3;
export const PANTRY_DEPTH = 0.9;
const CLEAR = 1.2; // free walking depth in front of the counter

/** Collider for a pantry at `spot`. */
export function pantryCollider(spot: PantrySpot): AABB {
  const turned = Math.abs(Math.sin(spot.rotationY)) > 0.5;
  return turned
    ? boxAt(spot.x, spot.z, PANTRY_DEPTH, PANTRY_LENGTH, 1.1)
    : boxAt(spot.x, spot.z, PANTRY_LENGTH, PANTRY_DEPTH, 1.1);
}

const hits = (a: AABB, b: AABB): boolean =>
  a.min[0] < b.max[0] && a.max[0] > b.min[0] && a.min[2] < b.max[2] && a.max[2] > b.min[2];

/** The footprint plus the walking space in front of it. */
function zone(spot: PantrySpot): AABB {
  const f = pantryCollider(spot);
  const dx = Math.sin(spot.rotationY) * CLEAR;
  const dz = Math.cos(spot.rotationY) * CLEAR;
  return {
    min: [Math.min(f.min[0], f.min[0] + dx), 0, Math.min(f.min[2], f.min[2] + dz)],
    max: [Math.max(f.max[0], f.max[0] + dx), 1.1, Math.max(f.max[2], f.max[2] + dz)],
  };
}

const isWall = (b: AABB, size: RoomSize): boolean =>
  b.min[0] < -size.width / 2 + 0.01 ||
  b.max[0] > size.width / 2 - 0.01 ||
  b.min[2] < -size.depth / 2 + 0.01 ||
  b.max[2] > size.depth / 2 - 0.01;

/**
 * First wall slot, scanning the back wall, then the left wall, then the front wall, whose
 * counter and walking space touch no prop and stay clear of every anchor (lift, spawn).
 * Throws if the room is completely full, so a layout mistake fails loudly in the floor tests.
 */
export function findPantrySpot(
  size: RoomSize,
  colliders: readonly AABB[],
  anchors: readonly SceneAnchor[],
): PantrySpot {
  const props = colliders.filter((b) => !isWall(b, size));
  const hw = size.width / 2;
  const hd = size.depth / 2;
  const half = PANTRY_LENGTH / 2;
  const slots: PantrySpot[] = [];
  for (let x = -hw + half + 0.4; x <= hw - half - 0.4; x += 1) {
    slots.push({ x, z: -hd + PANTRY_DEPTH / 2 + 0.05, rotationY: 0 });
  }
  for (let z = -hd + half + 0.4; z <= hd - half - 0.4; z += 1) {
    slots.push({ x: -hw + PANTRY_DEPTH / 2 + 0.05, z, rotationY: Math.PI / 2 });
  }
  for (let x = -hw + half + 0.4; x <= hw - half - 0.4; x += 1) {
    slots.push({ x, z: hd - PANTRY_DEPTH / 2 - 0.05, rotationY: Math.PI });
  }
  const found = slots.find((s) => {
    const z = zone(s);
    if (props.some((p) => hits(z, p))) return false;
    return !anchors.some((a) => {
      const pad = 1.2;
      const ax = a.position[0];
      const az = a.position[2];
      return (
        ax > z.min[0] - pad && ax < z.max[0] + pad && az > z.min[2] - pad && az < z.max[2] + pad
      );
    });
  });
  if (!found) throw new Error('No free wall slot for the pantry');
  return found;
}

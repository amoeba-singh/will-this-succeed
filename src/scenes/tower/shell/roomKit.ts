import type { AABB } from '@/contracts';

/** Pure helpers for building a floor's room. Metres, Y up. Room is centred on x = z = 0. */
export interface RoomSize {
  width: number;
  depth: number;
  height: number;
}

/** Four wall colliders just outside the walkable rectangle, so the player slides along the walls. */
export function wallColliders(size: RoomSize, thickness = 0.6): AABB[] {
  const hw = size.width / 2;
  const hd = size.depth / 2;
  const h = size.height;
  return [
    { min: [-hw - thickness, 0, -hd - thickness], max: [hw + thickness, h, -hd] },
    { min: [-hw - thickness, 0, hd], max: [hw + thickness, h, hd + thickness] },
    { min: [-hw - thickness, 0, -hd], max: [-hw, h, hd] },
    { min: [hw, 0, -hd], max: [hw + thickness, h, hd] },
  ];
}

/** Walkable bounds [minX, minZ, maxX, maxZ] of a room. */
export function roomBounds(size: RoomSize): [number, number, number, number] {
  return [-size.width / 2, -size.depth / 2, size.width / 2, size.depth / 2];
}

/** A collider for a free-standing box centred at (x, z). */
export function boxAt(x: number, z: number, w: number, d: number, h = 1.2): AABB {
  return { min: [x - w / 2, 0, z - d / 2], max: [x + w / 2, h, z + d / 2] };
}

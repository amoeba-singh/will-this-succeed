import type { AABB } from '@/contracts';

/**
 * Collision (A-05). Pure 2D maths on the ground plane (x, z). The player is a circle; scene
 * colliders are AABBs whose y-range decides whether they matter (boxes the player walks under or
 * over are ignored).
 */
export type XZ = [number, number];

export const PLAYER_HEIGHT = 1.9;

/** Does this collider block a player standing at floor height `y`? */
export function blocks(box: AABB, y = 0): boolean {
  return box.max[1] > y + 0.05 && box.min[1] < y + PLAYER_HEIGHT;
}

/** Push a circle out of one box. Returns the corrected centre (same array if no overlap). */
export function pushOut(p: XZ, radius: number, box: AABB): XZ {
  const minX = box.min[0];
  const maxX = box.max[0];
  const minZ = box.min[2];
  const maxZ = box.max[2];
  const cx = Math.min(maxX, Math.max(minX, p[0]));
  const cz = Math.min(maxZ, Math.max(minZ, p[1]));
  const dx = p[0] - cx;
  const dz = p[1] - cz;
  const distSq = dx * dx + dz * dz;
  if (distSq >= radius * radius) return p;

  if (distSq > 1e-9) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    return [p[0] + (dx / dist) * push, p[1] + (dz / dist) * push];
  }
  // Centre is inside the box: leave through the nearest face.
  const left = p[0] - minX;
  const right = maxX - p[0];
  const front = p[1] - minZ;
  const back = maxZ - p[1];
  const m = Math.min(left, right, front, back);
  if (m === left) return [minX - radius, p[1]];
  if (m === right) return [maxX + radius, p[1]];
  if (m === front) return [p[0], minZ - radius];
  return [p[0], maxZ + radius];
}

/** Resolve against every blocking box, a few passes so corners between boxes settle. */
export function resolve(p: XZ, radius: number, boxes: readonly AABB[], y = 0): XZ {
  let cur = p;
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    for (const box of boxes) {
      if (!blocks(box, y)) continue;
      const next = pushOut(cur, radius, box);
      if (next !== cur) {
        cur = next;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return cur;
}

/**
 * Move from `from` by `delta`, sliding along walls. The move is split into steps no longer than
 * half the radius so a fast run can never tunnel through a thin wall.
 */
export function moveWithCollision(
  from: XZ,
  delta: XZ,
  radius: number,
  boxes: readonly AABB[],
  y = 0,
): XZ {
  const length = Math.hypot(delta[0], delta[1]);
  const steps = Math.max(1, Math.ceil(length / (radius * 0.5)));
  let cur = resolve(from, radius, boxes, y);
  for (let i = 0; i < steps; i++) {
    cur = resolve([cur[0] + delta[0] / steps, cur[1] + delta[1] / steps], radius, boxes, y);
  }
  return cur;
}

/** Keep a point inside a rectangle [minX, minZ, maxX, maxZ]. */
export function clampToBounds(p: XZ, bounds: [number, number, number, number], margin = 0): XZ {
  return [
    Math.min(bounds[2] - margin, Math.max(bounds[0] + margin, p[0])),
    Math.min(bounds[3] - margin, Math.max(bounds[1] + margin, p[1])),
  ];
}

/**
 * Fraction (0..1) along the segment a to b at which it first enters a blocking box, or 1 if it
 * never does. Used to pull the follow camera in front of walls.
 */
export function firstHit(
  a: [number, number, number],
  b: [number, number, number],
  boxes: readonly AABB[],
): number {
  let best = 1;
  for (const box of boxes) {
    let t0 = 0;
    let t1 = 1;
    let hit = true;
    for (let axis = 0; axis < 3; axis++) {
      const d = b[axis]! - a[axis]!;
      if (Math.abs(d) < 1e-9) {
        if (a[axis]! < box.min[axis]! || a[axis]! > box.max[axis]!) {
          hit = false;
          break;
        }
      } else {
        let ta = (box.min[axis]! - a[axis]!) / d;
        let tb = (box.max[axis]! - a[axis]!) / d;
        if (ta > tb) [ta, tb] = [tb, ta];
        t0 = Math.max(t0, ta);
        t1 = Math.min(t1, tb);
        if (t0 > t1) {
          hit = false;
          break;
        }
      }
    }
    if (hit && t0 < best) best = t0;
  }
  return best;
}

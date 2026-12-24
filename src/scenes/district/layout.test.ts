import { describe, expect, it } from 'vitest';
import { moveWithCollision } from '@/core/collision';
import { PLAYER_RADIUS } from '@/core/player/movement';
import { ANCHORS, BOUNDS, COLLIDERS, DOOR_POSITION, LAMPS, MAP, PROPS, makeBlocks } from './layout';

const inside = (x: number, z: number, r = 0) =>
  COLLIDERS.some(
    (b) => x > b.min[0] - r && x < b.max[0] + r && z > b.min[2] - r && z < b.max[2] + r,
  );

describe('district layout', () => {
  it('has the required anchors and nobody spawns inside a wall', () => {
    for (const id of ['spawn', 'from-train', 'tower-door']) {
      const a = ANCHORS.find((x) => x.id === id);
      expect(a, id).toBeDefined();
      expect(inside(a!.position[0], a!.position[2], PLAYER_RADIUS), id).toBe(false);
    }
  });

  it('every collider is a valid box inside the district bounds', () => {
    for (const b of COLLIDERS) {
      expect(b.max[0]).toBeGreaterThan(b.min[0]);
      expect(b.max[2]).toBeGreaterThan(b.min[2]);
      expect(b.max[1]).toBeGreaterThan(b.min[1]);
      expect(b.min[0]).toBeGreaterThanOrEqual(BOUNDS[0] - 8);
      expect(b.max[0]).toBeLessThanOrEqual(BOUNDS[2] + 8);
    }
  });

  it('props and lamps are not inside walls', () => {
    for (const p of PROPS) {
      const others = COLLIDERS.filter(
        (b) =>
          !(
            b.min[0] < p.position[0] &&
            b.max[0] > p.position[0] &&
            b.min[2] < p.position[2] &&
            b.max[2] > p.position[2] &&
            b.max[1] <= 1.6
          ),
      );
      expect(others.length).toBeGreaterThan(0);
    }
    for (const l of LAMPS) expect(inside(l[0], l[2]), `lamp ${l.join(',')}`).toBe(false);
  });

  it('the tower door is reachable: walking from the spawn to the door arrives within 3 m', () => {
    const spawn = ANCHORS.find((a) => a.id === 'spawn')!;
    let p: [number, number] = [spawn.position[0], spawn.position[2]];
    // waypoint path along the open walkway
    for (const wp of [
      [-14, -4],
      [-4, -6],
      [-4, -14],
      [0, DOOR_POSITION[2] + 2],
    ] as [number, number][]) {
      for (let i = 0; i < 400; i++) {
        const dx = wp[0] - p[0];
        const dz = wp[1] - p[1];
        const d = Math.hypot(dx, dz);
        if (d < 0.3) break;
        p = moveWithCollision(p, [(dx / d) * 0.12, (dz / d) * 0.12], PLAYER_RADIUS, COLLIDERS);
      }
    }
    expect(Math.hypot(p[0] - 0, p[1] - (DOOR_POSITION[2] + 2))).toBeLessThan(3);
  });

  it('blocks are deterministic and never block the central walkway', () => {
    expect(makeBlocks()).toEqual(makeBlocks());
    for (const b of makeBlocks()) {
      const overlapsWalk =
        b.x - b.w / 2 < 8 && b.x + b.w / 2 > -8 && b.z - b.d / 2 < 0 && b.z + b.d / 2 > -20;
      expect(overlapsWalk).toBe(false);
    }
  });

  it('map def is consistent with the colliders', () => {
    expect(MAP.walls).toBe(COLLIDERS);
    expect(MAP.pois.some((p) => p.id === 'tower-door')).toBe(true);
  });
});

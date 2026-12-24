import { describe, expect, it } from 'vitest';
import { PLAYER_RADIUS } from '@/core/player/movement';
import { ANCHORS, COLLIDERS, SIZE } from './layout';

describe('trading floor layout', () => {
  it('has the anchors a floor needs, all inside the room and clear of furniture', () => {
    for (const id of ['spawn', 'from-lift', 'lift', 'terminal', 'bell']) {
      const a = ANCHORS.find((x) => x.id === id);
      expect(a, id).toBeDefined();
      const [x, , z] = a!.position;
      expect(Math.abs(x)).toBeLessThan(SIZE.width / 2);
      expect(Math.abs(z)).toBeLessThan(SIZE.depth / 2);
      const blocked = COLLIDERS.some(
        (b) =>
          x > b.min[0] - PLAYER_RADIUS &&
          x < b.max[0] + PLAYER_RADIUS &&
          z > b.min[2] - PLAYER_RADIUS &&
          z < b.max[2] + PLAYER_RADIUS,
      );
      expect(blocked, id).toBe(false);
    }
  });
});

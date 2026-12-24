import { describe, expect, it } from 'vitest';
import { moveWithCollision } from '@/core/collision';
import { boxAt, roomBounds, wallColliders } from './roomKit';

describe('roomKit', () => {
  const size = { width: 20, depth: 10, height: 4 };

  it('walls keep a running player inside the room', () => {
    const walls = wallColliders(size);
    for (const dir of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      let p: [number, number] = [0, 0];
      for (let i = 0; i < 400; i++)
        p = moveWithCollision(p, [dir[0] * 0.2, dir[1] * 0.2], 0.4, walls);
      expect(Math.abs(p[0])).toBeLessThanOrEqual(10.001);
      expect(Math.abs(p[1])).toBeLessThanOrEqual(5.001);
    }
  });

  it('bounds and box helper', () => {
    expect(roomBounds(size)).toEqual([-10, -5, 10, 5]);
    const b = boxAt(2, 3, 4, 2);
    expect(b.min).toEqual([0, 0, 2]);
    expect(b.max).toEqual([4, 1.2, 4]);
  });
});

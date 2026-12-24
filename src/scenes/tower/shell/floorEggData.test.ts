import { describe, expect, it } from 'vitest';
import { getFloor } from '@/core/registry';
import { BINGO_IDS } from '@/core/quests';
import { FLOOR_EGGS } from './floorEggData';
import copy from '@/data/copy/bingo.json';

describe('floor eggs', () => {
  it('cover the six tower squares of the card, once each', () => {
    const ids = FLOOR_EGGS.map((e) => e.id).sort();
    expect(ids).toEqual(BINGO_IDS.slice(6).slice().sort());
  });

  it.each(FLOOR_EGGS)('$id sits in free floor space on $floor', (egg) => {
    const floor = getFloor(egg.floor)!;
    const [x0, z0, x1, z1] = floor.map.bounds;
    const [x, , z] = egg.position;
    expect(x).toBeGreaterThan(x0 + 0.5);
    expect(x).toBeLessThan(x1 - 0.5);
    expect(z).toBeGreaterThan(z0 + 0.5);
    expect(z).toBeLessThan(z1 - 0.5);
    for (const c of floor.colliders) {
      const inside =
        x > c.min[0] - 0.4 && x < c.max[0] + 0.4 && z > c.min[2] - 0.4 && z < c.max[2] + 0.4;
      expect(inside).toBe(false);
    }
    for (const a of floor.anchors) {
      expect(Math.hypot(a.position[0] - x, a.position[2] - z)).toBeGreaterThan(2.5);
    }
  });

  it('every bingo square has copy', () => {
    for (const id of BINGO_IDS) expect(copy.items).toHaveProperty(id);
    for (const e of FLOOR_EGGS) expect(copy.floor).toHaveProperty(e.id);
  });
});

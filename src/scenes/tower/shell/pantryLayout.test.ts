import { describe, expect, it } from 'vitest';
import type { AABB } from '@/contracts';
import { findPantrySpot, pantryCollider } from './pantryLayout';
import { wallColliders } from './roomKit';
import * as lobby from '../floors/00-lobby/layout';
import * as quiz from '../floors/01-quiz/layout';
import * as charts from '../floors/02-charts/layout';
import * as trading from '../floors/03-trading/layout';
import * as risk from '../floors/04-risk/layout';
import * as chaos from '../floors/05-chaos/layout';
import * as history from '../floors/06-history/layout';
import * as chai from '../floors/07-chai/layout';
import * as roof from '../floors/08-roof/layout';

const hits = (a: AABB, b: AABB) =>
  a.min[0] < b.max[0] && a.max[0] > b.min[0] && a.min[2] < b.max[2] && a.max[2] > b.min[2];

const FLOORS = { lobby, quiz, charts, trading, risk, chaos, history, chai, roof };

describe('pantry on every floor', () => {
  for (const [name, f] of Object.entries(FLOORS)) {
    it(`${name}: counter sits inside the room, touches no prop, leaves the lift clear`, () => {
      const c = pantryCollider(f.PANTRY);
      expect(c.min[0]).toBeGreaterThanOrEqual(-f.SIZE.width / 2 - 0.01);
      expect(c.max[0]).toBeLessThanOrEqual(f.SIZE.width / 2 + 0.01);
      expect(c.min[2]).toBeGreaterThanOrEqual(-f.SIZE.depth / 2 - 0.01);
      expect(c.max[2]).toBeLessThanOrEqual(f.SIZE.depth / 2 + 0.01);
      const others = f.COLLIDERS.filter((b) => b !== f.COLLIDERS[f.COLLIDERS.length - 1]);
      const props = others.filter(
        (b) =>
          b.max[0] <= f.SIZE.width / 2 + 0.01 &&
          b.min[0] >= -f.SIZE.width / 2 - 0.01 &&
          b.min[2] >= -f.SIZE.depth / 2 - 0.01 &&
          b.max[2] <= f.SIZE.depth / 2 + 0.01,
      );
      for (const p of props) expect(hits(c, p)).toBe(false);
      const spawn = f.ANCHORS.find((a) => a.id === 'spawn')!;
      const [sx, , sz] = spawn.position;
      expect(sx > c.min[0] - 1 && sx < c.max[0] + 1 && sz > c.min[2] - 1 && sz < c.max[2] + 1).toBe(
        false,
      );
    });
  }

  it('throws when no wall slot is free', () => {
    const size = { width: 8, depth: 8, height: 3 };
    const full: AABB[] = [...wallColliders(size), { min: [-3.9, 0, -3.9], max: [3.9, 1, 3.9] }];
    expect(() => findPantrySpot(size, full, [])).toThrow();
  });
});

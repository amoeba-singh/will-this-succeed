import { describe, expect, it } from 'vitest';
import { copy } from '@/core/copy';
import { resolve } from '@/core/collision';
import { PLAYER_RADIUS } from '@/core/player/movement';
import { BOUNDS, COLLIDERS } from './layout';
import { BINGO_IDS } from '@/core/quests';
import { EGGS, WHISTLE_SPOT } from './eggs';

describe('district easter eggs', () => {
  it('have copy and unique ids', () => {
    expect(new Set(EGGS.map((e) => e.id)).size).toBe(EGGS.length);
    for (const e of EGGS) expect(copy.all(`district.eggs.${e.id}`).length).toBeGreaterThan(1);
  });
  it('can be reached: the spot is inside bounds and not blocked', () => {
    for (const e of EGGS) {
      const p: [number, number] = [e.position[0], e.position[2]];
      expect(resolve(p, PLAYER_RADIUS, COLLIDERS)).toEqual(p);
      expect(p[0]).toBeGreaterThan(BOUNDS[0]);
      expect(p[0]).toBeLessThan(BOUNDS[2]);
    }
  });
});

describe('district quest spots', () => {
  it('the whistle lies on free ground inside the map', () => {
    const p: [number, number] = [WHISTLE_SPOT[0], WHISTLE_SPOT[2]];
    expect(resolve(p, PLAYER_RADIUS, COLLIDERS)).toEqual(p);
    expect(p[0]).toBeGreaterThan(BOUNDS[0]);
    expect(p[0]).toBeLessThan(BOUNDS[2]);
    expect(p[1]).toBeLessThan(BOUNDS[3]);
  });
  it('every district egg is a bingo square', () => {
    for (const e of EGGS) expect(BINGO_IDS as readonly string[]).toContain(e.id);
  });
});

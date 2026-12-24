import { describe, expect, it } from 'vitest';
import { copy } from '@/core/copy';
import { routeIssues } from '@/core/npc/npc';
import { COLLIDERS, MAP } from './layout';
import { NPCS } from './npcs';

describe('00-lobby npcs', () => {
  it('stand and walk only in open ground', () => {
    for (const n of NPCS) expect(routeIssues(n, COLLIDERS, MAP.bounds)).toEqual([]);
  });
  it('have copy', () => {
    for (const n of NPCS) expect(copy.all(`npc.${n.id}.lines`).length).toBeGreaterThan(1);
  });
});

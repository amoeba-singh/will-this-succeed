import { describe, expect, it } from 'vitest';
import { copy } from '@/core/copy';
import { routeIssues } from '@/core/npc/npc';
import { BOUNDS, COLLIDERS } from './layout';
import { NPCS } from './npcs';

describe('district npcs', () => {
  it('stand and walk only in open ground', () => {
    for (const n of NPCS) expect(routeIssues(n, COLLIDERS, BOUNDS)).toEqual([]);
  });
  it('rain lines, where present, have at least two variants', () => {
    for (const n of NPCS) {
      if (copy.has(`npc.${n.id}.rain`))
        expect(copy.all(`npc.${n.id}.rain`).length).toBeGreaterThan(1);
    }
  });
  it('have unique ids and copy for name, role and lines', () => {
    expect(new Set(NPCS.map((n) => n.id)).size).toBe(NPCS.length);
    for (const n of NPCS) {
      expect(copy.all(`npc.${n.id}.lines`).length).toBeGreaterThan(1);
      expect(copy.all(`npc.${n.id}.name`)).toHaveLength(1);
      expect(copy.all(`npc.${n.id}.role`)).toHaveLength(1);
    }
  });
});

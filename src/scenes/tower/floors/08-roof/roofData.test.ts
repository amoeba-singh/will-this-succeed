import { describe, expect, it } from 'vitest';
import type { BatchMember } from '@/contracts';
import { memberById, orderMembers, roofMembers, slotOfMember } from './roofData';

const mk = (id: string, desk: string): BatchMember => ({
  id,
  name: id,
  desk,
  consent: { name: true, photo: false, quote: true },
});

describe('roof data', () => {
  it('orders members so each desk shares plaques', () => {
    const ordered = orderMembers([mk('a', 'X'), mk('b', 'Y'), mk('c', 'X')]);
    expect(ordered.map((m) => m.id)).toEqual(['a', 'c', 'b']);
  });
  it('has 32 placeholder members, each with a plaque', () => {
    expect(roofMembers).toHaveLength(32);
    for (const m of roofMembers) expect(slotOfMember(m.id)).toBeDefined();
    expect(memberById('p7')?.name).toBe('Member 07');
    expect(slotOfMember('nope')).toBeUndefined();
  });
  it('a pod of four lands on one pillar', () => {
    const pillars = new Set(roofMembers.slice(0, 4).map((m) => slotOfMember(m.id)!.pillar));
    expect(pillars.size).toBe(1);
  });
  it('members past the slot count have no plaque but still exist', () => {
    const many = Array.from({ length: 40 }, (_, i) => mk(`m${i}`, `D${i % 3}`));
    expect(slotOfMember(orderMembers(many)[39]!.id, orderMembers(many))).toBeUndefined();
  });
});

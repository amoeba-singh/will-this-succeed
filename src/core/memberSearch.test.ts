import { describe, expect, it } from 'vitest';
import type { BatchMember } from '@/contracts';
import { distance, scoreName, searchMembers } from './memberSearch';
import { awardedMembers, groupByDesk, initialsOf, loadMembers } from './members';

const mk = (id: string, name: string, over: Partial<BatchMember> = {}): BatchMember => ({
  id,
  name,
  desk: 'Pod A',
  consent: { name: true, photo: false, quote: true },
  ...over,
});
const people = [
  mk('1', 'Anaya Rao'),
  mk('2', 'Rohan Mehta'),
  mk('3', 'Secret Person', { consent: { name: false, photo: false, quote: false } }),
  mk('4', 'Meera Iyer', { nickname: 'Chai Captain' }),
];

describe('member search', () => {
  it('distance handles edits and swaps', () => {
    expect(distance('rohan', 'rohan')).toBe(0);
    expect(distance('rohna', 'rohan')).toBe(1);
    expect(distance('anya', 'anaya')).toBe(1);
  });
  it('finds exact, prefix and typo matches', () => {
    expect(searchMembers(people, 'rohan')[0]!.id).toBe('2');
    expect(searchMembers(people, 'ana')[0]!.id).toBe('1');
    expect(searchMembers(people, 'rohna')[0]!.id).toBe('2');
    expect(searchMembers(people, 'chia')[0]!.id).toBe('4');
  });
  it('finds by nickname too', () => {
    expect(searchMembers(people, 'chai capt')[0]!.id).toBe('4');
    expect(searchMembers(people, 'chai captian')[0]!.id).toBe('4');
  });
  it('never finds a member who has not consented to their name', () => {
    expect(searchMembers(people, 'secret')).toEqual([]);
    expect(searchMembers(people, 'person')).toEqual([]);
  });
  it('returns nothing for blank or wildly different queries', () => {
    expect(searchMembers(people, '')).toEqual([]);
    expect(searchMembers(people, 'zzzzzzz')).toEqual([]);
    expect(scoreName('Rohan Mehta', '   ')).toBe(0);
  });
  it('placeholder names are searchable with typos', () => {
    const all = loadMembers();
    expect(searchMembers(all, 'mebmer 7')[0]!.id).toBe('p7');
    expect(searchMembers(all, 'member 05')).toEqual([]);
  });
});

describe('member helpers', () => {
  it('initials: private is a question mark, placeholders read M7', () => {
    expect(initialsOf(people[0]!)).toBe('AR');
    expect(initialsOf(people[2]!)).toBe('?');
    expect(initialsOf(mk('9', 'Member 07'))).toBe('M7');
  });
  it('groups by desk and lists awards only with quote consent', () => {
    expect(groupByDesk(loadMembers()).size).toBe(8);
    const all = loadMembers();
    expect(awardedMembers(all).length).toBeGreaterThan(5);
    expect(
      awardedMembers([
        mk('1', 'A', { award: 'X', consent: { name: true, photo: false, quote: false } }),
      ]),
    ).toEqual([]);
  });
});

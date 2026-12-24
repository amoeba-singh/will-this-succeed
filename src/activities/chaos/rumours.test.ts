import { describe, expect, it } from 'vitest';
import data from '@/data/rumours.json';
import copyData from '@/data/copy/chaos.json';
import { isCorrect, pickRumours, ROUNDS } from './rumours';

describe('rumours', () => {
  it('data is well formed with a healthy mix', () => {
    const ids = data.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(data.filter((d) => d.real).length).toBeGreaterThanOrEqual(6);
    expect(data.filter((d) => !d.real).length).toBeGreaterThanOrEqual(6);
    expect(data.length).toBeGreaterThanOrEqual(ROUNDS);
  });
  it('every entry has copy for headline, source and tell', () => {
    const rumours = copyData.rumour.items as Record<string, Record<string, string>>;
    for (const d of data) {
      expect(rumours[d.id]?.headline, d.id).toBeTruthy();
      expect(rumours[d.id]?.source, d.id).toBeTruthy();
      expect(rumours[d.id]?.tell, d.id).toBeTruthy();
    }
  });
  it('picks a deterministic, duplicate-free set', () => {
    const a = pickRumours(data, 4);
    expect(a).toEqual(pickRumours(data, 4));
    expect(new Set(a.map((x) => x.id)).size).toBe(a.length);
    expect(a).toHaveLength(ROUNDS);
  });
  it('judges answers', () => {
    expect(isCorrect({ id: 'x', real: true }, true)).toBe(true);
    expect(isCorrect({ id: 'x', real: true }, false)).toBe(false);
  });
});

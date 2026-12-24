import { describe, expect, it } from 'vitest';
import { coverRect, wrapLines } from './passCard';
import {
  formatLoss,
  loadStats,
  mergeStats,
  pickHighlight,
  recordStats,
  sanitizeStats,
} from './runStats';

const measure = (s: string) => s.length * 10;

describe('pass card helpers', () => {
  it('wraps words and truncates with an ellipsis', () => {
    expect(wrapLines('one two three four', 90, measure)).toEqual(['one two', 'three', 'four']);
    const cut = wrapLines('aaa bbb ccc ddd eee fff', 40, measure, 2);
    expect(cut).toHaveLength(2);
    expect(cut[1]!.endsWith('…')).toBe(true);
    expect(wrapLines('   ', 100, measure)).toEqual(['']);
  });
  it('cover fit keeps the aspect ratio and centres the crop', () => {
    const r = coverRect(2000, 1000, 960, 700);
    expect(r.sw / r.sh).toBeCloseTo(960 / 700);
    expect(r.sx + r.sw / 2).toBeCloseTo(1000);
    expect(r.sy).toBeGreaterThan(-1e-6);
  });
});

describe('run stats', () => {
  it('picks highlights in priority order and falls back to a default', () => {
    expect(pickHighlight({}).kind).toBe('none');
    expect(pickHighlight({ eggs: 2 }).kind).toBe('eggs');
    expect(pickHighlight({ eggs: 2, quiz: { score: 3, max: 5 } }).kind).toBe('quiz');
    expect(pickHighlight({ quiz: { score: 3, max: 5 }, fat: { score: 400, max: 800 } }).kind).toBe(
      'fat',
    );
    const f = pickHighlight({ worstPnl: -14320, fat: { score: 1, max: 2 } });
    expect(f.kind).toBe('fno');
    expect(f.vars.pnl).toBe('-₹14,320');
    expect(formatLoss(-5)).toBe('-₹5');
  });
  it('drops junk and never produces NaN', () => {
    expect(
      sanitizeStats({
        worstPnl: 5,
        fat: { score: 'x', max: 3 },
        quiz: { score: 1, max: 0 },
        eggs: NaN,
      }),
    ).toEqual({});
    expect(sanitizeStats(null)).toEqual({});
  });
  it('merges to the best result and stores safely', () => {
    expect(mergeStats({ worstPnl: -100 }, { worstPnl: -900 }).worstPnl).toBe(-900);
    expect(
      mergeStats({ quiz: { score: 1, max: 4 } }, { quiz: { score: 3, max: 4 } }).quiz?.score,
    ).toBe(3);
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    recordStats({ eggs: 2 }, storage);
    recordStats({ eggs: 1, worstPnl: -50 }, storage);
    expect(loadStats(storage)).toEqual({ eggs: 2, worstPnl: -50 });
    expect(loadStats({ getItem: () => '{bad' })).toEqual({});
    expect(() =>
      recordStats(
        { eggs: 1 },
        {
          getItem: () => null,
          setItem: () => {
            throw new Error('full');
          },
        },
      ),
    ).not.toThrow();
  });
});

import { describe, expect, it } from 'vitest';

/** D-13: a light style check over every copy file. Catches leftovers before they reach the batch. */
const files = import.meta.glob<unknown>('../data/copy/*.json', { eager: true, import: 'default' });

function* strings(value: unknown, path: string): Generator<[string, string]> {
  if (typeof value === 'string') yield [path, value];
  else if (Array.isArray(value))
    for (const [i, v] of value.entries()) yield* strings(v, `${path}.${i}`);
  else if (value && typeof value === 'object')
    for (const [k, v] of Object.entries(value)) yield* strings(v, `${path}.${k}`);
}

const all = Object.entries(files).flatMap(([file, v]) => [...strings(v, file.split('/').pop()!)]);

describe('copy quality', () => {
  it('finds copy to check', () => {
    expect(all.length).toBeGreaterThan(300);
  });
  it('has no leftovers, blanks or stray whitespace', () => {
    const bad = all.filter(
      ([, s]) =>
        s.trim() !== s ||
        (/ {2}/.test(s) && !s.includes('·')) ||
        /\b(TODO|FIXME|lorem|ipsum|undefined|NaN)\b/i.test(s) ||
        /⟦|\{\{/.test(s),
    );
    expect(bad).toEqual([]);
  });
  it('allows empty strings only for deliberately blank labels', () => {
    const empty = all.filter(([, s]) => s === '').map(([p]) => p);
    expect(empty.every((p) => p.startsWith('ui.json.hud.here.'))).toBe(true);
  });
  it('uses balanced {placeholders}', () => {
    const bad = all.filter(([, s]) => {
      const open = (s.match(/\{/g) ?? []).length;
      const close = (s.match(/\}/g) ?? []).length;
      return open !== close || /\{[^}\w]|\{\w*\s/.test(s);
    });
    expect(bad).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { resetProgress } from './resetProgress';

function memory(initial: Record<string, string>) {
  const m = new Map(Object.entries(initial));
  return {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    keys: () => [...m.keys()],
  };
}

describe('resetProgress', () => {
  it('removes every ns.* key and nothing else', () => {
    const s = memory({ 'ns.save.v1': '{}', 'ns.fno.v1': '1', 'ns.capsule.v1': 'x', other: 'keep' });
    expect(resetProgress(s)).toBe(3);
    expect(s.keys()).toEqual(['other']);
  });
  it('is safe with no storage or an empty one', () => {
    expect(resetProgress(undefined)).toBe(0);
    expect(resetProgress(memory({}))).toBe(0);
  });
});

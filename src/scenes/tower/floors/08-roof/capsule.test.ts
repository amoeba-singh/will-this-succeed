import { describe, expect, it } from 'vitest';
import {
  MAX_NOTE,
  OPEN_ON,
  canOpen,
  clean,
  daysUntilOpen,
  loadNote,
  saveNote,
  seal,
  toText,
} from './capsule';

describe('time capsule', () => {
  it('seals trimmed notes, caps length, rejects empty', () => {
    expect(seal('   ', 1)).toBeUndefined();
    expect(seal('  hello  ', 5)).toEqual({ text: 'hello', sealedAt: 5 });
    expect(clean('x'.repeat(2000))).toHaveLength(MAX_NOTE);
  });
  it('opens only on or after 1 Jan 2031', () => {
    expect(canOpen(OPEN_ON - 1)).toBe(false);
    expect(canOpen(OPEN_ON)).toBe(true);
    expect(daysUntilOpen(OPEN_ON)).toBe(0);
    expect(daysUntilOpen(OPEN_ON - 1)).toBe(1);
    expect(daysUntilOpen(OPEN_ON + 10_000_000)).toBe(0);
  });
  it('round-trips through storage and survives junk', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    saveNote(storage, { text: 'hi', sealedAt: 9 });
    expect(loadNote(storage)).toEqual({ text: 'hi', sealedAt: 9 });
    mem.set('ns.capsule.v1', '{"text":5}');
    expect(loadNote(storage)).toBeUndefined();
    mem.set('ns.capsule.v1', 'nope');
    expect(loadNote(storage)).toBeUndefined();
    expect(loadNote(undefined)).toBeUndefined();
  });
  it('exports plain text with the header and dates', () => {
    const text = toText({ text: 'See you in 2031', sealedAt: Date.UTC(2026, 10, 15) }, 'Dear us');
    expect(text).toContain('Dear us');
    expect(text).toContain('2026-11-15');
    expect(text).toContain('See you in 2031');
  });
});

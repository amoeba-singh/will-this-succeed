import { describe, expect, it } from 'vitest';
import { MAX_ENTRIES, MAX_TEXT, addEntry, loadEntries, saveEntries, validate } from './guestbook';

describe('guestbook', () => {
  it('rejects empty input and trims and caps the rest', () => {
    expect(validate('', 'hi')).toBeUndefined();
    expect(validate('me', '   ')).toBeUndefined();
    expect(validate('  me ', '  hello   there ')).toEqual({ nick: 'me', text: 'hello there' });
    expect(validate('me', 'x'.repeat(500))!.text).toHaveLength(MAX_TEXT);
  });
  it('adds newest first and caps the list', () => {
    let list = addEntry([], 'a', 'one', 1);
    list = addEntry(list, 'b', 'two', 2);
    expect(list.map((e) => e.nick)).toEqual(['b', 'a']);
    for (let i = 0; i < MAX_ENTRIES + 5; i++) list = addEntry(list, 'z', `m${i}`, i);
    expect(list).toHaveLength(MAX_ENTRIES);
    expect(addEntry(list, '', 'x', 9)).toEqual(list);
  });
  it('round-trips through storage and survives junk', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    saveEntries(storage, [{ nick: 'a', text: 'b', at: 1 }]);
    expect(loadEntries(storage)).toEqual([{ nick: 'a', text: 'b', at: 1 }]);
    mem.set('ns.guestbook.v1', '[{"nick":1}]');
    expect(loadEntries(storage)).toEqual([]);
    mem.set('ns.guestbook.v1', 'nope');
    expect(loadEntries(storage)).toEqual([]);
    expect(loadEntries(undefined)).toEqual([]);
  });
});

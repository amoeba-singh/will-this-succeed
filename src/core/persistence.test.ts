import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SAVE_KEY,
  defaultSave,
  loadSave,
  sanitizeSave,
  startPersistence,
  writeSave,
  type StorageLike,
} from './persistence';
import { useGameStore } from './store';

class MemoryStorage implements StorageLike {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

const throwing: StorageLike = {
  getItem() {
    throw new Error('blocked');
  },
  setItem() {
    throw new Error('blocked');
  },
  removeItem() {
    throw new Error('blocked');
  },
};

afterEach(() => {
  vi.useRealTimers();
});

describe('sanitizeSave', () => {
  it('returns defaults for junk', () => {
    expect(sanitizeSave(null)).toEqual(defaultSave());
    expect(sanitizeSave('x')).toEqual(defaultSave());
    expect(sanitizeSave(42)).toEqual(defaultSave());
  });

  it('keeps valid fields and drops invalid ones', () => {
    const result = sanitizeSave({
      stamps: ['G', '3', 'nope', '3', 7],
      fnoWallet: -5,
      settings: { quality: 'ultra' },
      lastFloor: 'roof',
      homeStation: 42,
      commuteSeen: 'yes',
      nickname: 'x'.repeat(100),
    });
    expect(result.stamps).toEqual(['G', '3']);
    expect(result.fnoWallet).toBe(defaultSave().fnoWallet);
    expect(result.settings.quality).toBe('med');
    expect(result.lastFloor).toBe('roof');
    expect(result.homeStation).toBeUndefined();
    expect(result.commuteSeen).toBe(false);
    expect(result.nickname).toHaveLength(24);
  });

  it('fills missing avatar fields from the default avatar', () => {
    const result = sanitizeSave({ avatar: { outfit: 'kurta', accessories: { specs: true } } });
    expect(result.avatar.outfit).toBe('kurta');
    expect(result.avatar.accessories.specs).toBe(true);
    expect(result.avatar.accessories.backpack).toBe(defaultSave().avatar.accessories.backpack);
  });
});

describe('load and write', () => {
  it('round-trips a save', () => {
    const storage = new MemoryStorage();
    const save = { ...defaultSave(), stamps: ['1' as const], commuteSeen: true };
    expect(writeSave(save, storage)).toBe(true);
    expect(loadSave(storage)).toEqual(save);
  });

  it('survives corrupt JSON and blocked storage', () => {
    const storage = new MemoryStorage();
    storage.setItem(SAVE_KEY, '{not json');
    expect(loadSave(storage)).toEqual(defaultSave());
    expect(loadSave(throwing)).toEqual(defaultSave());
    expect(writeSave(defaultSave(), throwing)).toBe(false);
  });
});

describe('startPersistence', () => {
  it('hydrates the store and saves changes after the debounce', () => {
    vi.useFakeTimers();
    const storage = new MemoryStorage();
    writeSave({ ...defaultSave(), stamps: ['2'], commuteSeen: true }, storage);

    const stop = startPersistence(storage, 100);
    expect(useGameStore.getState().stamps).toEqual(['2']);
    expect(useGameStore.getState().commuteSeen).toBe(true);

    useGameStore.getState().addStamp('3');
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').stamps).toEqual(['2']); // not yet
    vi.advanceTimersByTime(150);
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').stamps).toEqual(['2', '3']);

    stop();
    useGameStore.getState().addStamp('4');
    vi.advanceTimersByTime(500);
    expect(JSON.parse(storage.getItem(SAVE_KEY) ?? '{}').stamps).toEqual(['2', '3']);
  });
});

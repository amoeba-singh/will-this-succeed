import type { FloorId, PlayerSave } from '@/contracts';
import { isFloorId } from './floors';
import { DEFAULT_AVATAR } from './store/avatar';
import { STARTING_WALLET } from './store/activity';
import { useGameStore, type GameState } from './store';

/**
 * One versioned save in localStorage. Every read and write is wrapped in try/catch because storage
 * can be blocked or full. The app must work with no storage at all.
 */
export const SAVE_KEY = 'ns.save.v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function defaultSave(): PlayerSave {
  return {
    avatar: DEFAULT_AVATAR,
    stamps: [],
    fnoWallet: STARTING_WALLET,
    settings: { quality: 'med' },
    commuteSeen: false,
  };
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const QUALITIES = ['low', 'med', 'high'] as const;

/** Merge unknown stored data over defaults, dropping anything with the wrong shape. */
export function sanitizeSave(raw: unknown): PlayerSave {
  const base = defaultSave();
  if (!isObject(raw)) return base;

  const stamps = Array.isArray(raw.stamps)
    ? ([...new Set(raw.stamps.filter(isFloorId))] as FloorId[])
    : base.stamps;
  const quality =
    isObject(raw.settings) && QUALITIES.includes(raw.settings.quality as never)
      ? (raw.settings.quality as PlayerSave['settings']['quality'])
      : base.settings.quality;
  const avatar = isObject(raw.avatar)
    ? {
        ...base.avatar,
        ...(raw.avatar as Partial<PlayerSave['avatar']>),
        accessories: {
          ...base.avatar.accessories,
          ...(isObject(raw.avatar.accessories)
            ? (raw.avatar.accessories as Partial<PlayerSave['avatar']['accessories']>)
            : {}),
        },
      }
    : base.avatar;

  return {
    avatar,
    homeStation: typeof raw.homeStation === 'string' ? raw.homeStation : undefined,
    stamps,
    fnoWallet:
      typeof raw.fnoWallet === 'number' && Number.isFinite(raw.fnoWallet) && raw.fnoWallet >= 0
        ? raw.fnoWallet
        : base.fnoWallet,
    nickname: typeof raw.nickname === 'string' ? raw.nickname.slice(0, 24) : undefined,
    lastFloor: isFloorId(raw.lastFloor) ? raw.lastFloor : undefined,
    settings: { quality },
    commuteSeen: raw.commuteSeen === true,
  };
}

export function loadSave(storage?: StorageLike): PlayerSave {
  try {
    const store = storage ?? window.localStorage;
    const text = store.getItem(SAVE_KEY);
    return text ? sanitizeSave(JSON.parse(text)) : defaultSave();
  } catch {
    return defaultSave();
  }
}

export function writeSave(save: PlayerSave, storage?: StorageLike): boolean {
  try {
    (storage ?? window.localStorage).setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function clearSave(storage?: StorageLike): void {
  try {
    (storage ?? window.localStorage).removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function selectSave(state: GameState): PlayerSave {
  return {
    avatar: state.avatar,
    homeStation: state.homeStation,
    stamps: state.stamps,
    fnoWallet: state.fnoWallet,
    nickname: state.nickname,
    lastFloor: state.floor ?? undefined,
    settings: { quality: state.quality },
    commuteSeen: state.commuteSeen,
  };
}

/**
 * Load the save into the store, then keep saving (debounced) whenever persisted fields change.
 * Call once at startup. Returns a function that stops saving.
 */
export function startPersistence(storage?: StorageLike, debounceMs = 300): () => void {
  const saved = loadSave(storage);
  useGameStore.setState({
    avatar: saved.avatar,
    homeStation: saved.homeStation,
    stamps: saved.stamps,
    fnoWallet: saved.fnoWallet,
    nickname: saved.nickname,
    quality: saved.settings.quality,
    commuteSeen: saved.commuteSeen,
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  const unsubscribe = useGameStore.subscribe((state, prev) => {
    const a = selectSave(state);
    const b = selectSave(prev);
    if (JSON.stringify(a) === JSON.stringify(b)) return;
    clearTimeout(timer);
    timer = setTimeout(() => writeSave(a, storage), debounceMs);
  });

  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}

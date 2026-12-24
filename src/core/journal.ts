import { useSyncExternalStore } from 'react';
import { EMPTY_JOURNAL, BINGO_IDS, bingoRows, parseJournal, type Journal } from './quests';

/** The player's journal: quests, carried items, collectibles, found eggs. Saved on this device. */
export const JOURNAL_KEY = 'ns.journal.v1';

function load(): Journal {
  try {
    const raw = window.localStorage.getItem(JOURNAL_KEY);
    return raw ? parseJournal(JSON.parse(raw)) : EMPTY_JOURNAL;
  } catch {
    return EMPTY_JOURNAL;
  }
}

let state: Journal = typeof window === 'undefined' ? EMPTY_JOURNAL : load();
const listeners = new Set<() => void>();

export const getJournal = (): Journal => state;

export function updateJournal(fn: (j: Journal) => Journal): void {
  const next = fn(state);
  if (next === state) return;
  state = next;
  try {
    window.localStorage.setItem(JOURNAL_KEY, JSON.stringify(state));
  } catch {
    // private mode or full storage: the journal still works for this visit
  }
  listeners.forEach((l) => l());
}

/** Test helper: replace the journal without touching storage rules. */
export function resetJournalForTests(next: Journal = EMPTY_JOURNAL): void {
  state = next;
  listeners.forEach((l) => l());
}

export function useJournal(): Journal {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getJournal,
    getJournal,
  );
}

/** Marks an egg found. Returns what changed so callers can toast. */
export function findEgg(id: string): {
  isNew: boolean;
  count: number;
  rowDone: boolean;
  all: boolean;
} {
  if (!(BINGO_IDS as readonly string[]).includes(id) || state.eggs.includes(id)) {
    return { isNew: false, count: state.eggs.length, rowDone: false, all: false };
  }
  const before = bingoRows(state.eggs).filter(Boolean).length;
  updateJournal((j) => ({ ...j, eggs: [...j.eggs, id] }));
  const after = bingoRows(state.eggs).filter(Boolean).length;
  return {
    isNew: true,
    count: state.eggs.length,
    rowDone: after > before,
    all: state.eggs.length === BINGO_IDS.length,
  };
}

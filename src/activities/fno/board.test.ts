import { describe, expect, it } from 'vitest';
import {
  buildBoard,
  emptyPlayerBoard,
  loadPlayerBoard,
  recordRound,
  savePlayerBoard,
} from './board';

const stub = [
  { nick: 'A', pnl: 100 },
  { nick: 'B', pnl: -50 },
];

describe('fno board', () => {
  it('tracks best and round count', () => {
    let b = emptyPlayerBoard();
    b = recordRound(b, -200);
    b = recordRound(b, 80);
    b = recordRound(b, 10);
    expect(b.best).toBe(80);
    expect(b.rounds).toBe(3);
  });
  it('only shows the player when opted in with a nickname and a result', () => {
    const played = { optedIn: true, best: 500, rounds: 1 };
    expect(buildBoard(stub, { ...played, optedIn: false }, 'Me')).toHaveLength(2);
    expect(buildBoard(stub, played, '  ')).toHaveLength(2);
    expect(buildBoard(stub, { ...played, best: undefined }, 'Me')).toHaveLength(2);
    const rows = buildBoard(stub, played, 'Me');
    expect(rows[0]).toEqual({ nick: 'Me', pnl: 500, you: true });
  });
  it('round-trips through storage and survives junk', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    savePlayerBoard(storage, { optedIn: true, best: 12, rounds: 2 });
    expect(loadPlayerBoard(storage)).toEqual({ optedIn: true, best: 12, rounds: 2 });
    mem.set('ns.fno.v1', '{nope');
    expect(loadPlayerBoard(storage)).toEqual(emptyPlayerBoard());
    expect(loadPlayerBoard(undefined)).toEqual(emptyPlayerBoard());
  });
});

/** Opt-in nickname board (C-11). Local only: invented stub rows plus the player's best round. */
export interface BoardRow {
  nick: string;
  pnl: number;
  you?: boolean;
}

export interface PlayerBoard {
  optedIn: boolean;
  best: number | undefined;
  rounds: number;
}

const KEY = 'ns.fno.v1';

export function emptyPlayerBoard(): PlayerBoard {
  return { optedIn: false, best: undefined, rounds: 0 };
}

export function loadPlayerBoard(storage: Pick<Storage, 'getItem'> | undefined): PlayerBoard {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return emptyPlayerBoard();
    const p = JSON.parse(raw) as Partial<PlayerBoard>;
    return {
      optedIn: p.optedIn === true,
      best: typeof p.best === 'number' && Number.isFinite(p.best) ? p.best : undefined,
      rounds: typeof p.rounds === 'number' && p.rounds >= 0 ? Math.floor(p.rounds) : 0,
    };
  } catch {
    return emptyPlayerBoard();
  }
}

export function savePlayerBoard(
  storage: Pick<Storage, 'setItem'> | undefined,
  board: PlayerBoard,
): void {
  try {
    storage?.setItem(KEY, JSON.stringify(board));
  } catch {
    // Storage can be blocked; the board just will not persist.
  }
}

export function recordRound(board: PlayerBoard, pnl: number): PlayerBoard {
  return {
    ...board,
    rounds: board.rounds + 1,
    best: board.best === undefined ? pnl : Math.max(board.best, pnl),
  };
}

/** Stub rows plus the player (only if opted in, with a nickname and a played round), best first. */
export function buildBoard(
  stub: readonly { nick: string; pnl: number }[],
  player: PlayerBoard,
  nickname: string | undefined,
): BoardRow[] {
  const rows: BoardRow[] = stub.map((r) => ({ ...r }));
  const nick = nickname?.trim();
  if (player.optedIn && nick && player.best !== undefined) {
    rows.push({ nick, pnl: player.best, you: true });
  }
  return rows.sort((a, b) => b.pnl - a.pnl).slice(0, 8);
}

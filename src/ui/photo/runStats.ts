/**
 * Run highlights for the shareable pass (ticket 1). A tiny local record of the funniest things the
 * player did, so the photo card can show one real callout. Pure picking logic plus guarded storage.
 */
export interface RunStats {
  /** Worst F&O round (a negative number), if any round lost money. */
  worstPnl?: number;
  /** Best Fat Finger score and its maximum. */
  fat?: { score: number; max: number };
  /** Best quiz score and its maximum. */
  quiz?: { score: number; max: number };
  /** Easter eggs found so far (best count across visits). */
  eggs?: number;
}

export const RUN_KEY = 'ns.run.v1';

const num = (x: unknown): number | undefined =>
  typeof x === 'number' && Number.isFinite(x) ? x : undefined;
const pair = (x: unknown): { score: number; max: number } | undefined => {
  if (typeof x !== 'object' || x === null) return undefined;
  const o = x as Record<string, unknown>;
  const score = num(o.score);
  const max = num(o.max);
  return score !== undefined && max !== undefined && max > 0 && score >= 0
    ? { score, max }
    : undefined;
};

export function sanitizeStats(raw: unknown): RunStats {
  if (typeof raw !== 'object' || raw === null) return {};
  const o = raw as Record<string, unknown>;
  const out: RunStats = {};
  const worst = num(o.worstPnl);
  if (worst !== undefined && worst < 0) out.worstPnl = worst;
  const fat = pair(o.fat);
  if (fat) out.fat = fat;
  const quiz = pair(o.quiz);
  if (quiz) out.quiz = quiz;
  const eggs = num(o.eggs);
  if (eggs !== undefined && eggs > 0) out.eggs = Math.floor(eggs);
  return out;
}

export function loadStats(storage: Pick<Storage, 'getItem'> | undefined = safeStorage()): RunStats {
  try {
    const raw = storage?.getItem(RUN_KEY);
    return raw ? sanitizeStats(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

/** Keep the better of two records. Pure. */
export function mergeStats(a: RunStats, b: RunStats): RunStats {
  const better = (x?: { score: number; max: number }, y?: { score: number; max: number }) =>
    !x ? y : !y ? x : y.score / y.max > x.score / x.max ? y : x;
  const out: RunStats = {};
  const worst =
    a.worstPnl === undefined
      ? b.worstPnl
      : b.worstPnl === undefined
        ? a.worstPnl
        : Math.min(a.worstPnl, b.worstPnl);
  if (worst !== undefined) out.worstPnl = worst;
  const fat = better(a.fat, b.fat);
  if (fat) out.fat = fat;
  const quiz = better(a.quiz, b.quiz);
  if (quiz) out.quiz = quiz;
  const eggs = Math.max(a.eggs ?? 0, b.eggs ?? 0);
  if (eggs > 0) out.eggs = eggs;
  return out;
}

/** Record new results. Never throws; the app works with storage blocked. */
export function recordStats(
  patch: RunStats,
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = safeStorage(),
): void {
  try {
    storage?.setItem(RUN_KEY, JSON.stringify(mergeStats(loadStats(storage), sanitizeStats(patch))));
  } catch {
    /* storage blocked or full: skip */
  }
}

function safeStorage(): Storage | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}

export type HighlightKind = 'fno' | 'fat' | 'quiz' | 'eggs' | 'none';
export interface Highlight {
  kind: HighlightKind;
  vars: Record<string, string | number>;
}

/** "-₹14,320" style amount for the callout. */
export const formatLoss = (pnl: number): string =>
  `-₹${Math.round(Math.abs(pnl)).toLocaleString('en-IN')}`;

/** Priority: biggest F&O loss, then Fat Finger, quiz, easter eggs, then a default joke. */
export function pickHighlight(stats: RunStats): Highlight {
  if (stats.worstPnl !== undefined && stats.worstPnl < 0)
    return { kind: 'fno', vars: { pnl: formatLoss(stats.worstPnl) } };
  if (stats.fat) return { kind: 'fat', vars: { score: stats.fat.score, max: stats.fat.max } };
  if (stats.quiz) return { kind: 'quiz', vars: { score: stats.quiz.score, max: stats.quiz.max } };
  if (stats.eggs) return { kind: 'eggs', vars: { n: stats.eggs } };
  return { kind: 'none', vars: {} };
}

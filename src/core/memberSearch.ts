import type { BatchMember } from '@/contracts';
import { shownName } from './members';

/**
 * Fuzzy name search (D-11). Only names the member has consented to show are searchable, so a
 * private member can never be found by typing their name. Tolerates typos and transposed letters.
 */
export function distance(a: string, b: string): number {
  // Optimal string alignment: insert, delete, substitute, swap neighbours (each cost 1).
  const m = a.length;
  const n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...Array<number>(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, d[i - 2]![j - 2]! + 1);
      }
      d[i]![j] = best;
    }
  }
  return d[m]![n]!;
}

const normalise = (s: string): string =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim();

/** Higher is a better match; 0 is no match. */
export function scoreName(name: string, query: string): number {
  const n = normalise(name);
  const q = normalise(query);
  if (!q) return 0;
  if (n === q) return 100;
  if (n.startsWith(q)) return 90;
  if (n.includes(q)) return 80;
  const nameTokens = n.split(/\s+/);
  const queryTokens = q.split(/\s+/);
  let total = 0;
  for (const qt of queryTokens) {
    const tolerance = Math.max(1, Math.floor(qt.length / 3));
    let best = Infinity;
    if (/^\d+$/.test(qt)) {
      // Numbers must match exactly (ignoring leading zeros): 7 is not 07's neighbour 01.
      if (nameTokens.some((nt) => /^\d+$/.test(nt) && Number(nt) === Number(qt))) best = 0;
    } else
      for (const nt of nameTokens)
        best = Math.min(best, distance(qt, nt), distance(qt, nt.slice(0, qt.length)));
    if (best > tolerance) return 0;
    total += 60 - best * 10;
  }
  return Math.round(total / queryTokens.length);
}

export function searchMembers(
  members: readonly BatchMember[],
  query: string,
  limit = 6,
): BatchMember[] {
  return members
    .flatMap((m) => {
      const name = shownName(m);
      if (!name) return [];
      const score = Math.max(scoreName(name, query), m.nickname ? scoreName(m.nickname, query) : 0);
      return score > 0 ? [{ m, score }] : [];
    })
    .sort((a, b) => b.score - a.score || a.m.name.localeCompare(b.m.name))
    .slice(0, limit)
    .map((x) => x.m);
}

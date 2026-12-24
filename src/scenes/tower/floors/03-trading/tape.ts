import { rng } from '@/activities/charts/toolkit';

/** Simulated ticker tape for the wall. Invented symbols, random numbers, nothing real. */
export interface TapeItem {
  symbol: string;
  price: number;
  pct: number;
}

export const SYMBOLS = [
  'SIMX',
  'CHAI',
  'VADA',
  'LOKL',
  'DABB',
  'MIDC',
  'BEST',
  'TAPG',
  'GORG',
  'SKYW',
  'RAIL',
  'MASA',
] as const;

export function tapeItems(seed: number, count: number = SYMBOLS.length): TapeItem[] {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => ({
    symbol: SYMBOLS[i % SYMBOLS.length]!,
    price: Math.round((80 + r() * 2400) * 100) / 100,
    pct: Math.round((r() * 6 - 3) * 100) / 100,
  }));
}

export function formatTapeItem(item: TapeItem): string {
  const arrow = item.pct >= 0 ? '▲' : '▼';
  return `${item.symbol} ${item.price.toFixed(2)} ${arrow}${Math.abs(item.pct).toFixed(2)}%`;
}

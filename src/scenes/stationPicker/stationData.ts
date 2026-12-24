import type { Station } from '@/contracts';
import raw from '@/data/stations.json';

/**
 * Station data helpers (B-01). The data file is src/data/stations.json.
 * Every entry stays `verified: false` until a human checks it against official timetables (H-01).
 */
export type Line = Station['line'];
export const LINES: readonly Line[] = ['western', 'central', 'harbour', 'metro', 'other'];

export const LINE_LABEL: Record<Line, string> = {
  western: 'Western',
  central: 'Central',
  harbour: 'Harbour',
  metro: 'Metro',
  other: 'Other',
};

export interface StationIssue {
  id: string;
  message: string;
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

/** Structural checks. Returns an empty array when the data is sound. */
export function validateStations(list: unknown): StationIssue[] {
  const issues: StationIssue[] = [];
  if (!Array.isArray(list)) return [{ id: '*', message: 'stations data is not an array' }];

  const ids = new Set<string>();
  const orders = new Map<string, Set<number>>();

  list.forEach((item, index) => {
    const id = isObject(item) && typeof item.id === 'string' ? item.id : `#${index}`;
    const bad = (message: string) => issues.push({ id, message });
    if (!isObject(item)) return bad('not an object');

    if (typeof item.id !== 'string' || !/^[a-z0-9-]+$/.test(item.id))
      bad('id must be a lowercase slug');
    else if (ids.has(item.id)) bad('duplicate id');
    else ids.add(item.id);

    if (typeof item.name !== 'string' || item.name.trim() === '') bad('name is empty');
    if (!LINES.includes(item.line as Line)) bad(`unknown line "${String(item.line)}"`);
    if (!Number.isInteger(item.order) || (item.order as number) < 0)
      bad('order must be an integer >= 0');
    if (!Number.isInteger(item.rideMinutesToGoregaon) || (item.rideMinutesToGoregaon as number) < 0)
      bad('rideMinutesToGoregaon must be an integer >= 0');
    if (typeof item.verified !== 'boolean') bad('verified must be a boolean');
    if (item.interchange !== undefined && typeof item.interchange !== 'string')
      bad('interchange must be a string when present');

    if (typeof item.line === 'string' && Number.isInteger(item.order)) {
      const set = orders.get(item.line) ?? new Set<number>();
      if (set.has(item.order as number))
        bad(`duplicate order ${String(item.order)} on ${item.line}`);
      set.add(item.order as number);
      orders.set(item.line, set);
    }
  });

  for (const line of LINES) {
    if (!orders.has(line)) issues.push({ id: line, message: 'line has no stations' });
  }
  return issues;
}

export const stations: readonly Station[] = raw as Station[];

export function stationsOnLine(line: Line, list: readonly Station[] = stations): Station[] {
  return list.filter((s) => s.line === line).sort((a, b) => a.order - b.order);
}

export function findStation(
  id: string | undefined,
  list: readonly Station[] = stations,
): Station | undefined {
  return id === undefined ? undefined : list.find((s) => s.id === id);
}

/** Case-insensitive, accent-tolerant substring search over names. Empty query returns nothing. */
export function searchStations(
  query: string,
  list: readonly Station[] = stations,
  limit = 8,
): Station[] {
  const q = normalise(query);
  if (!q) return [];
  const starts: Station[] = [];
  const contains: Station[] = [];
  for (const s of list) {
    const name = normalise(s.name);
    if (name.startsWith(q)) starts.push(s);
    else if (name.includes(q)) contains.push(s);
  }
  return [...starts, ...contains].slice(0, limit);
}

function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const MIN_RIDE_SECONDS = 60;
export const MAX_RIDE_SECONDS = 90;
/** Real commutes can be 90+ minutes, so the on-screen ride is compressed into 60 to 90 seconds. */
export const FULL_COMPRESSION_MINUTES = 90;

/** On-screen ride length for a station: 60 s for the shortest commutes up to 90 s for the longest. */
export function rideSeconds(station: Pick<Station, 'rideMinutesToGoregaon'>): number {
  const t = Math.min(1, Math.max(0, station.rideMinutesToGoregaon / FULL_COMPRESSION_MINUTES));
  return Math.round(MIN_RIDE_SECONDS + t * (MAX_RIDE_SECONDS - MIN_RIDE_SECONDS));
}

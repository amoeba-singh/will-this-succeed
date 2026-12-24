/**
 * World events: the festival evening and the monsoon shower. Which one a day gets depends on the
 * visitor's calendar date and how many in-game midnights have passed, so repeat visits differ.
 * Pure: no React, no store.
 */
export type EventKind = 'festival' | 'monsoon';
export type DayKind = EventKind | 'clear';

/** Hours of the day (0 to 24) when each event is on. */
export const EVENT_WINDOWS: Record<EventKind, readonly [number, number]> = {
  monsoon: [15, 19],
  festival: [18.5, 22.5],
};

/** A small integer mix so neighbouring days do not follow a pattern. */
function mix(n: number): number {
  let x = Math.imul(n | 0, 0x9e3779b1) ^ 0x85ebca6b;
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d);
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39);
  return (x ^ (x >>> 15)) >>> 0;
}

/** One number for a calendar day plus the in-game day count. */
export function daySeed(date: Date, worldDay: number): number {
  return date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate() + worldDay * 7;
}

/** Two days in five bring a festival, two a monsoon, one is clear. */
export function dayKind(seed: number): DayKind {
  const r = mix(seed) % 5;
  return r < 2 ? 'festival' : r < 4 ? 'monsoon' : 'clear';
}

export function inWindow(kind: EventKind, hours: number): boolean {
  const [a, b] = EVENT_WINDOWS[kind];
  return hours >= a && hours < b;
}

/** The event on right now, if any. `forced` (from ?event=) overrides the schedule. */
export function activeEvent(hours: number, seed: number, forced?: EventKind): EventKind | null {
  const kind = forced ?? dayKind(seed);
  if (kind === 'clear') return null;
  return forced ? kind : inWindow(kind, hours) ? kind : null;
}

/** ?event=festival or ?event=monsoon forces that event all day (demos and testing). */
export function readEventParam(search: string): EventKind | undefined {
  const v = new URLSearchParams(search).get('event');
  return v === 'festival' || v === 'monsoon' ? v : undefined;
}

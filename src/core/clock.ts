/**
 * World clock (A-02). One continuous 24h cycle drives sky, lights and windows.
 *
 * Design:
 * - Precise time lives in a plain object (NOT React state), so 60 fps consumers read it with
 *   getWorldHours() inside useFrame without causing re-renders.
 * - A coarse copy is synced into the store (world.timeOfDay) a few times per second for the HUD
 *   and any React code that only needs the minute.
 * - Pure helpers below are unit tested. The rAF loop is the only impure part.
 */
import { useGameStore } from './store';

/** Real seconds for one full 24h game day at speed 1. */
export const DEFAULT_DAY_LENGTH_SECONDS = 20 * 60;
/** Never advance more than this many real seconds in one tick (tab was hidden, debugger paused). */
export const MAX_TICK_SECONDS = 0.25;
/** How often (real seconds) the precise clock is copied into the store. */
export const STORE_SYNC_SECONDS = 0.25;

export type DayPhase = 'night' | 'dawn' | 'day' | 'dusk';

/** Wrap any number of hours into [0, 24). */
export function wrapHours(hours: number): number {
  if (!Number.isFinite(hours)) return 0;
  return ((hours % 24) + 24) % 24;
}

/** Hours (0 to 24) of a Date in the visitor's own local time. */
export function hoursFromDate(date: Date): number {
  return date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
}

/** Advance game hours by a real-time delta. Negative or non-finite deltas do nothing. */
export function advanceHours(
  hours: number,
  dtSeconds: number,
  dayLengthSeconds: number = DEFAULT_DAY_LENGTH_SECONDS,
  speed = 1,
): number {
  if (!Number.isFinite(dtSeconds) || dtSeconds <= 0 || dayLengthSeconds <= 0 || speed <= 0) {
    return wrapHours(hours);
  }
  const dt = Math.min(dtSeconds, MAX_TICK_SECONDS);
  return wrapHours(hours + (dt / dayLengthSeconds) * 24 * speed);
}

/** "9:15 PM". Rounds to the nearest minute and carries correctly (e.g. 9.999h becomes 10:00 AM). */
export function formatClock(hours: number): string {
  const totalMinutes = Math.round(wrapHours(hours) * 60) % (24 * 60);
  const h24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** Coarse phase of day. Boundaries are shared by sky, lamps and NPC chatter. */
export function phaseOf(hours: number): DayPhase {
  const h = wrapHours(hours);
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 20) return 'dusk';
  return 'night';
}

/** 0 in full daylight, 1 in full night, smooth through dawn and dusk. For lamps and windows. */
export function nightFactor(hours: number): number {
  const h = wrapHours(hours);
  const smooth = (edge0: number, edge1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };
  if (h < 12) return 1 - smooth(5, 7, h); // dawn: 5 to 7
  return smooth(17, 20, h); // dusk: 17 to 20
}

export interface WorldClockOptions {
  startHours?: number;
  dayLengthSeconds?: number;
  speed?: number;
  paused?: boolean;
}

/** The clock itself. Pure and deterministic: drive it with tick(dt). */
export class WorldClock {
  private hours: number;
  dayLengthSeconds: number;
  speed: number;
  paused: boolean;
  private sinceSync = 0;
  /** How many midnights have passed since the clock started. */
  days = 0;

  constructor(options: WorldClockOptions = {}) {
    this.hours = wrapHours(options.startHours ?? 18.5);
    this.dayLengthSeconds = options.dayLengthSeconds ?? DEFAULT_DAY_LENGTH_SECONDS;
    this.speed = options.speed ?? 1;
    this.paused = options.paused ?? false;
  }

  get(): number {
    return this.hours;
  }

  set(hours: number): void {
    this.hours = wrapHours(hours);
    this.sinceSync = STORE_SYNC_SECONDS; // force a sync on the next tick
  }

  /** Advance by dt real seconds. Returns true when the coarse copy should be synced to the store. */
  tick(dtSeconds: number): boolean {
    if (this.paused) return false;
    const before = this.hours;
    this.hours = advanceHours(this.hours, dtSeconds, this.dayLengthSeconds, this.speed);
    if (this.hours < before) this.days += 1;
    this.sinceSync += Math.min(Math.max(dtSeconds, 0), MAX_TICK_SECONDS);
    if (this.sinceSync >= STORE_SYNC_SECONDS) {
      this.sinceSync = 0;
      return true;
    }
    return false;
  }
}

/** Debug overrides from the URL: ?time=21.5 (hours) and ?speed=10. Ignored if invalid. */
export function readClockParams(search: string): { time?: number; speed?: number } {
  const params = new URLSearchParams(search);
  const out: { time?: number; speed?: number } = {};
  const time = Number(params.get('time'));
  if (params.has('time') && Number.isFinite(time) && time >= 0 && time <= 24) out.time = time;
  const speed = Number(params.get('speed'));
  if (params.has('speed') && Number.isFinite(speed) && speed > 0 && speed <= 1000)
    out.speed = speed;
  return out;
}

// ---- singleton + loop (the only impure part) ----

export const worldClock = new WorldClock({ startHours: hoursFromDate(new Date()) });

/** Precise hours for per-frame consumers (useFrame). Does not trigger React renders. */
export function getWorldHours(): number {
  return worldClock.get();
}

/** Midnights passed since the clock started (drives which event a given day gets). */
export function getWorldDay(): number {
  return worldClock.days;
}

/** Jump the world to a time (debug panel, cutscenes). Updates the store immediately. */
export function setWorldHours(hours: number): void {
  worldClock.set(hours);
  useGameStore.getState().setTimeOfDay(worldClock.get());
}

export function setClockSpeed(speed: number): void {
  worldClock.speed = Math.min(1000, Math.max(0.01, speed));
  useGameStore.getState().setClockSpeed(worldClock.speed);
}

export function setClockPaused(paused: boolean): void {
  worldClock.paused = paused;
  useGameStore.getState().setClockPaused(paused);
}

let stopLoop: (() => void) | undefined;

/**
 * Start the clock. Safe to call more than once (the first loop wins). Returns a stop function.
 * Reads ?time= and ?speed= overrides when a search string is given.
 */
export function startClock(search = typeof window === 'undefined' ? '' : window.location.search) {
  if (stopLoop) return stopLoop;

  const { time, speed } = readClockParams(search);
  if (time !== undefined) worldClock.set(time);
  if (speed !== undefined) worldClock.speed = speed;
  const store = useGameStore.getState();
  store.setTimeOfDay(worldClock.get());
  store.setClockSpeed(worldClock.speed);
  store.setClockPaused(worldClock.paused);

  let last = performance.now();
  let frame = 0;
  const loop = (now: number) => {
    const dt = (now - last) / 1000;
    last = now;
    if (worldClock.tick(dt)) useGameStore.getState().setTimeOfDay(worldClock.get());
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  stopLoop = () => {
    cancelAnimationFrame(frame);
    stopLoop = undefined;
  };
  return stopLoop;
}

/** React hook: coarse hours (updates about 4 times a second). Use getWorldHours() in useFrame. */
export function useWorldTime(): number {
  return useGameStore((s) => s.timeOfDay);
}

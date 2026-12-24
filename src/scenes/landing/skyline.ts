/**
 * Procedural skyline for the landing backdrop. Pure and deterministic (seeded), so it can be
 * unit tested and always looks the same. Invented buildings only: nothing here depicts a real one.
 */
export interface Building {
  x: number;
  z: number;
  /** Footprint width (x) and depth (z), height (y), in metres. Base sits on y = 0. */
  w: number;
  d: number;
  h: number;
  /** Random window-texture offset (0..1) so repeated buildings do not look cloned. */
  uOffset: number;
  vOffset: number;
  /** The hero glass tower. Exactly one per skyline. */
  tower: boolean;
}

/** Small fast seeded RNG (mulberry32). Returns floats in [0, 1). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const TOWER = { x: 9, z: -18, w: 4.4, d: 4.4, h: 31 } as const;
/** Rows of background buildings: [z, minHeight, maxHeight]. Rows are 8m apart. */
const ROWS: ReadonlyArray<readonly [number, number, number]> = [
  [-34, 14, 30],
  [-26, 9, 22],
  [-10, 4, 12],
];
const X_MIN = -58;
const X_MAX = 58;
const TOWER_CLEARANCE = 7; // keep neighbours this far (in x) from the tower so it stands alone

/** Height multiplier by x: 0.3 on the far left, rising smoothly to 1 around the tower. */
export function leftFalloff(x: number): number {
  const t = Math.min(1, Math.max(0, (x + 28) / 40));
  return 0.3 + 0.7 * t * t * (3 - 2 * t);
}

export function makeSkyline(seed = 7): Building[] {
  const rand = seededRandom(seed);
  const buildings: Building[] = [];

  for (const [z, hMin, hMax] of ROWS) {
    let x = X_MIN;
    while (x < X_MAX) {
      const w = 2.6 + rand() * 3.4;
      const d = 2.6 + rand() * 3.4;
      const cx = x + w / 2;
      // The city slopes down toward the left so the landing text has calm sky behind it.
      const h = (hMin + rand() * (hMax - hMin)) * leftFalloff(cx);
      const nearTower = Math.abs(cx - TOWER.x) < TOWER_CLEARANCE + w / 2 && z < -12;
      if (!nearTower) {
        buildings.push({ x: cx, z, w, d, h, uOffset: rand(), vOffset: rand(), tower: false });
      }
      x += w + 0.7 + rand() * 1.6; // street gap
    }
  }

  buildings.push({ ...TOWER, uOffset: 0.31, vOffset: 0.12, tower: true });
  return buildings;
}

/** True if two buildings' ground footprints overlap. Used by the tests. */
export function overlaps(a: Building, b: Building): boolean {
  return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.z - b.z) < (a.d + b.d) / 2;
}

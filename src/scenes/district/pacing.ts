import { WALK_SPEED } from '@/core/player/movement';
import { EGGS } from './eggs';
import { ANCHORS, DOOR_POSITION, PROPS, SCULPTURE } from './layout';
import { NPCS } from './npcs';

/**
 * Encounter pacing (ticket 3). The golden path is the walk from the station exit to the tower
 * door; a "beat" is anything worth stopping for (a person, a hidden joke, a stall) within sight of
 * it. Pure and tested, so a later edit to the layout cannot quietly open a dead stretch again.
 */
export type XZ = [number, number];

const spawn = ANCHORS.find((a) => a.id === 'spawn')!;
export const GOLDEN_PATH: XZ[] = [
  [spawn.position[0], spawn.position[2]],
  [-28, 3],
  [-14, -4],
  [-4, -6],
  [-4, -14],
  [0, DOOR_POSITION[2] + 2],
];

/** A beat is noticed from this far away (metres). */
export const SIGHT = 5;
export const MAX_GAP_SECONDS = 8;
export const MAX_WALK_SECONDS = 45;

const BEAT_PROPS = new Set(['cart-chai', 'cart-vada', 'stall-flower', 'stall-fruit', 'bus-stop']);

export function beats(): XZ[] {
  const out: XZ[] = [];
  for (const n of NPCS) {
    if (n.route && n.route.length > 0) {
      // A walker is met somewhere on its route: use the point of the route nearest to the path.
      out.push(...n.route.map((p): XZ => [p[0], p[1]]));
    } else out.push([n.home[0], n.home[1]]);
  }
  for (const e of EGGS) out.push([e.position[0], e.position[2]]);
  for (const p of PROPS) if (BEAT_PROPS.has(p.kind)) out.push([p.position[0], p.position[2]]);
  out.push([SCULPTURE.x, SCULPTURE.z]);
  return out;
}

export function pathLength(path: readonly XZ[]): number {
  let len = 0;
  for (let i = 1; i < path.length; i++)
    len += Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
  return len;
}

/** Points along the path every `step` metres. */
export function sample(path: readonly XZ[], step = 1): XZ[] {
  const pts: XZ[] = [path[0]!];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(d / step));
    for (let k = 1; k <= n; k++)
      pts.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return pts;
}

/** Longest stretch of the path, in seconds of walking, with no beat in sight. */
export function longestQuietSeconds(
  path: readonly XZ[] = GOLDEN_PATH,
  points: readonly XZ[] = beats(),
  step = 0.5,
): number {
  let worst = 0;
  let run = 0;
  for (const p of sample(path, step)) {
    const seen = points.some((b) => Math.hypot(b[0] - p[0], b[1] - p[1]) <= SIGHT);
    run = seen ? 0 : run + step / WALK_SPEED;
    worst = Math.max(worst, run);
  }
  return worst;
}

export const walkSeconds = (path: readonly XZ[] = GOLDEN_PATH): number =>
  pathLength(path) / WALK_SPEED;

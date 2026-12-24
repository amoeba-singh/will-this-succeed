import type { AABB, AvatarConfig } from '@/contracts';
import { clampToBounds, resolve, type XZ } from '../collision';

/**
 * NPC system (A-07), pure part. An NPC either stands at `home` or walks a loop of waypoints,
 * pausing at each. It turns to face the player when they are close. Rendering is in NpcLayer.
 */
export interface NpcDef {
  id: string;
  /** Copy lives at npc.<id>.{name, role, lines}. */
  avatar: AvatarConfig;
  home: XZ;
  /** Direction faced when idle and no player is near (forward = (sin, cos)). */
  yaw: number;
  /** Loop of waypoints. The NPC starts at `home`, which should be the first point. */
  route?: XZ[];
  speed?: number;
  /** Seconds to wait at each waypoint. */
  pause?: number;
  run?: boolean;
}

export interface NpcState {
  x: number;
  z: number;
  yaw: number;
  leg: number;
  wait: number;
  moving: boolean;
}

export const NOTICE_RADIUS = 5;
export const NPC_RADIUS = 0.4;
const WALK = 1.15;
const RUN = 3.2;

export const initNpc = (def: NpcDef): NpcState => ({
  x: def.home[0],
  z: def.home[1],
  yaw: def.yaw,
  leg: def.route && def.route.length > 1 ? 1 : 0,
  wait: 0,
  moving: false,
});

/** Shortest signed angle from a to b, in (-PI, PI]. */
export function angleDiff(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

function turn(from: number, to: number, dt: number, rate = 6): number {
  const d = angleDiff(from, to);
  const step = Math.min(Math.abs(d), rate * dt);
  return from + Math.sign(d) * step;
}

export const bearing = (fromX: number, fromZ: number, toX: number, toZ: number): number =>
  Math.atan2(toX - fromX, toZ - fromZ);

/**
 * Advance one NPC. `hold` freezes walking (the player is talking to them). `player` is the
 * player's ground position, used to face them when they are near.
 */
export function stepNpc(
  s: NpcState,
  def: NpcDef,
  dt: number,
  player: XZ | undefined,
  hold: boolean,
): NpcState {
  const near = player !== undefined && Math.hypot(player[0] - s.x, player[1] - s.z) < NOTICE_RADIUS;
  const route = def.route;
  let { x, z, yaw, leg, wait } = s;
  let moving = false;

  if (!hold && route && route.length > 1) {
    if (wait > 0) {
      wait = Math.max(0, wait - dt);
    } else {
      const target = route[leg]!;
      const dx = target[0] - x;
      const dz = target[1] - z;
      const dist = Math.hypot(dx, dz);
      const speed = def.speed ?? (def.run ? RUN : WALK);
      const stride = Math.min(dist, speed * dt);
      if (dist < 0.05) {
        leg = (leg + 1) % route.length;
        wait = def.pause ?? 1.5;
      } else {
        x += (dx / dist) * stride;
        z += (dz / dist) * stride;
        yaw = turn(yaw, Math.atan2(dx, dz), dt, 9);
        moving = true;
      }
    }
  }

  if (!moving) {
    const want = near && player ? bearing(x, z, player[0], player[1]) : def.route ? yaw : def.yaw;
    yaw = turn(yaw, want, dt);
  }
  return { x, z, yaw, leg, wait, moving };
}

/** Problems with where an NPC stands or walks: out of bounds, or inside a collider. Empty is good. */
export function routeIssues(
  def: NpcDef,
  colliders: readonly AABB[],
  bounds: [number, number, number, number],
): string[] {
  const issues: string[] = [];
  const points: XZ[] = [def.home, ...(def.route ?? [])];
  const check = (p: XZ, label: string) => {
    const inside = clampToBounds(p, bounds, NPC_RADIUS);
    if (inside[0] !== p[0] || inside[1] !== p[1]) issues.push(`${def.id}: ${label} out of bounds`);
    const free = resolve(p, NPC_RADIUS, colliders);
    if (free[0] !== p[0] || free[1] !== p[1]) issues.push(`${def.id}: ${label} inside a collider`);
  };
  points.forEach((p, i) => check(p, `point ${i}`));
  const route = def.route ?? [];
  for (let i = 0; i < route.length; i++) {
    const a = route[i]!;
    const b = route[(i + 1) % route.length]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(len / 0.5);
    for (let k = 1; k < n; k++) {
      const f = k / n;
      check(
        [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
        `leg ${i} at ${Math.round(f * 100)}%`,
      );
    }
  }
  return [...new Set(issues)];
}

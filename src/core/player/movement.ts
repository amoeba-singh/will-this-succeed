/** Player movement maths (A-04). Pure. Ground-plane vectors are [x, z]. */
export type XZ = [number, number];

export interface Keys {
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
}

export const WALK_SPEED = 3.4;
export const RUN_SPEED = 6.4;
export const PLAYER_RADIUS = 0.4;

/**
 * Camera-relative wish direction (unit length) or null when no key is held.
 * `yaw` is the direction the camera looks: forward = (sin yaw, cos yaw).
 */
export function wishDirection(keys: Keys, yaw: number): XZ | null {
  const f = (keys.forward ? 1 : 0) - (keys.back ? 1 : 0);
  const r = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (f === 0 && r === 0) return null;
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = -Math.cos(yaw);
  const rz = Math.sin(yaw);
  const x = fx * f + rx * r;
  const z = fz * f + rz * r;
  const len = Math.hypot(x, z);
  return [x / len, z / len];
}

/** Accelerate toward the wished velocity, decelerate faster when no key is held. */
export function stepVelocity(
  velocity: XZ,
  wish: XZ | null,
  speed: number,
  dt: number,
  accel = 32,
  decel = 44,
): XZ {
  const target: XZ = wish ? [wish[0] * speed, wish[1] * speed] : [0, 0];
  const rate = (wish ? accel : decel) * dt;
  const dx = target[0] - velocity[0];
  const dz = target[1] - velocity[1];
  const dist = Math.hypot(dx, dz);
  if (dist <= rate || dist < 1e-9) return target;
  return [velocity[0] + (dx / dist) * rate, velocity[1] + (dz / dist) * rate];
}

/** Shortest signed angle from `from` to `to`, in (-PI, PI]. */
export function angleDelta(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

/** Turn `current` toward `target` at an exponential rate (higher = snappier). */
export function turnToward(current: number, target: number, dt: number, rate = 14): number {
  return current + angleDelta(current, target) * (1 - Math.exp(-rate * dt));
}

export type Gait = 'idle' | 'walk' | 'run';

export function gaitOf(velocity: XZ, running: boolean): Gait {
  const speed = Math.hypot(velocity[0], velocity[1]);
  if (speed < 0.3) return 'idle';
  return running && speed > WALK_SPEED + 0.5 ? 'run' : 'walk';
}

/** Camera position offset from the look-at target, for a yaw/pitch/distance orbit. */
export function orbitOffset(
  yaw: number,
  pitch: number,
  distance: number,
): [number, number, number] {
  const c = Math.cos(pitch);
  return [-Math.sin(yaw) * c * distance, Math.sin(pitch) * distance, -Math.cos(yaw) * c * distance];
}

export const TURN_RATE = 2.4; // radians per second while steering with left/right
export const PEEK_RETURN_DELAY = 0.9; // seconds after a look-around before the camera swings back

/** Keyboard steering: right turns clockwise (yaw falls), left counter-clockwise. */
export function steerYaw(yaw: number, keys: Keys, dt: number, analogTurn = 0): number {
  const turn = (keys.left ? 1 : 0) - (keys.right ? 1 : 0) + analogTurn;
  return yaw + Math.max(-1, Math.min(1, turn)) * TURN_RATE * dt;
}

/** Keys with the steering pair removed: forward/back only, so steering never strafes. */
export function walkKeys(keys: Keys): Keys {
  return { forward: keys.forward, back: keys.back, left: false, right: false };
}

/**
 * Ease the camera yaw back behind the avatar once a look-around has ended. Does nothing
 * during the delay, while backing up, or while the camera is already behind the avatar.
 */
export function recenterYaw(
  yaw: number,
  facing: number,
  secondsSincePeek: number,
  backing: boolean,
  dt: number,
): number {
  if (backing || secondsSincePeek < PEEK_RETURN_DELAY) return yaw;
  return turnToward(yaw, facing, dt, 3);
}

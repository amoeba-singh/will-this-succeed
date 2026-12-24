import { describe, expect, it } from 'vitest';
import {
  RUN_SPEED,
  WALK_SPEED,
  angleDelta,
  gaitOf,
  PEEK_RETURN_DELAY,
  TURN_RATE,
  orbitOffset,
  recenterYaw,
  steerYaw,
  stepVelocity,
  turnToward,
  walkKeys,
  wishDirection,
} from './movement';

const none = { forward: false, back: false, left: false, right: false };

describe('movement', () => {
  it('no keys, no direction; opposite keys cancel', () => {
    expect(wishDirection(none, 0)).toBeNull();
    expect(wishDirection({ ...none, forward: true, back: true }, 0)).toBeNull();
  });

  it('forward follows the camera yaw', () => {
    const d = wishDirection({ ...none, forward: true }, Math.PI / 2)!;
    expect(d[0]).toBeCloseTo(1);
    expect(d[1]).toBeCloseTo(0);
  });

  it('right is screen-right of the camera', () => {
    const d = wishDirection({ ...none, right: true }, 0)!;
    expect(d[0]).toBeCloseTo(-1); // facing +z, screen right is -x
  });

  it('diagonals are normalised', () => {
    const d = wishDirection({ ...none, forward: true, right: true }, 0.7)!;
    expect(Math.hypot(d[0], d[1])).toBeCloseTo(1);
  });

  it('accelerates up to speed and stops with deceleration', () => {
    let v: [number, number] = [0, 0];
    for (let i = 0; i < 30; i++) v = stepVelocity(v, [0, 1], WALK_SPEED, 1 / 60);
    expect(v[1]).toBeCloseTo(WALK_SPEED);
    for (let i = 0; i < 30; i++) v = stepVelocity(v, null, WALK_SPEED, 1 / 60);
    expect(v).toEqual([0, 0]);
  });

  it('turns the short way round', () => {
    expect(angleDelta(3, -3)).toBeCloseTo(2 * Math.PI - 6);
    const t = turnToward(3.0, -3.0, 0.1);
    expect(t).toBeGreaterThan(3.0); // keeps going up through PI, not back down
  });

  it('gait', () => {
    expect(gaitOf([0, 0], false)).toBe('idle');
    expect(gaitOf([0, WALK_SPEED], true)).toBe('walk');
    expect(gaitOf([0, RUN_SPEED], true)).toBe('run');
    expect(gaitOf([0, RUN_SPEED], false)).toBe('walk');
  });

  it('orbit puts the camera behind the look direction', () => {
    const o = orbitOffset(0, 0, 5);
    expect(o[2]).toBeCloseTo(-5);
    expect(orbitOffset(0, Math.PI / 2, 5)[1]).toBeCloseTo(5);
  });
});

describe('keyboard steering and camera return', () => {
  it('right turns clockwise (yaw falls), left the other way, both cancel', () => {
    expect(steerYaw(0, { ...none, right: true }, 0.5)).toBeCloseTo(-TURN_RATE * 0.5);
    expect(steerYaw(0, { ...none, left: true }, 0.5)).toBeCloseTo(TURN_RATE * 0.5);
    expect(steerYaw(1, { ...none, left: true, right: true }, 0.5)).toBe(1);
  });

  it('walkKeys drops left and right so steering never strafes', () => {
    const k = walkKeys({ forward: true, back: false, left: true, right: true });
    expect(k).toEqual({ forward: true, back: false, left: false, right: false });
    expect(wishDirection(walkKeys({ ...none, left: true }), 0)).toBeNull();
  });

  it('camera waits, then eases back behind the avatar, but not while backing up', () => {
    expect(recenterYaw(1, 0, PEEK_RETURN_DELAY - 0.1, false, 0.1)).toBe(1);
    expect(recenterYaw(1, 0, 5, true, 0.1)).toBe(1);
    const y = recenterYaw(1, 0, 5, false, 0.1);
    expect(y).toBeLessThan(1);
    expect(y).toBeGreaterThan(0);
    let t = 1;
    for (let i = 0; i < 200; i++) t = recenterYaw(t, 0, 5, false, 0.05);
    expect(Math.abs(t)).toBeLessThan(0.01);
  });
});

import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR } from '../store/avatar';
import { NOTICE_RADIUS, angleDiff, initNpc, routeIssues, stepNpc, type NpcDef } from './npc';

const walker: NpcDef = {
  id: 'w',
  avatar: DEFAULT_AVATAR,
  home: [0, 0],
  yaw: 0,
  route: [
    [0, 0],
    [4, 0],
  ],
  pause: 1,
};

describe('npc stepping', () => {
  it('walks toward its next waypoint and pauses on arrival', () => {
    let s = initNpc(walker);
    for (let i = 0; i < 400 && s.x < 3.9; i++) s = stepNpc(s, walker, 0.05, undefined, false);
    expect(s.x).toBeGreaterThan(3.9);
    expect(s.moving).toBe(true);
    for (let i = 0; i < 20; i++) s = stepNpc(s, walker, 0.05, undefined, false);
    expect(s.moving).toBe(false);
    expect(s.wait).toBeGreaterThan(0);
  });
  it('loops: after the pause it heads back', () => {
    let s = initNpc(walker);
    for (let i = 0; i < 1000; i++) s = stepNpc(s, walker, 0.05, undefined, false);
    expect(s.x).toBeLessThan(4.01);
    expect(s.x).toBeGreaterThan(-0.01);
  });
  it('holds still while the player talks, and faces them', () => {
    const s0 = initNpc(walker);
    let s = s0;
    for (let i = 0; i < 40; i++) s = stepNpc(s, walker, 0.05, [0, 2], true);
    expect(s.x).toBe(s0.x);
    expect(angleDiff(s.yaw, 0)).toBeCloseTo(0, 1);
  });
  it('a standing npc faces a nearby player, then returns to its own yaw', () => {
    const idle: NpcDef = { id: 'i', avatar: DEFAULT_AVATAR, home: [0, 0], yaw: Math.PI };
    let s = initNpc(idle);
    for (let i = 0; i < 60; i++) s = stepNpc(s, idle, 0.05, [3, 0], false);
    expect(angleDiff(s.yaw, Math.PI / 2)).toBeCloseTo(0, 1);
    for (let i = 0; i < 60; i++) s = stepNpc(s, idle, 0.05, [NOTICE_RADIUS + 5, 0], false);
    expect(angleDiff(s.yaw, Math.PI)).toBeCloseTo(0, 1);
  });
  it('angleDiff takes the short way round', () => {
    expect(angleDiff(3, -3)).toBeCloseTo(2 * Math.PI - 6, 5);
  });
});

describe('routeIssues', () => {
  const wall = {
    min: [1.5, 0, -1] as [number, number, number],
    max: [2.5, 2, 1] as [number, number, number],
  };
  it('flags routes through walls and points out of bounds', () => {
    expect(routeIssues(walker, [wall], [-10, -10, 10, 10]).length).toBeGreaterThan(0);
    expect(routeIssues(walker, [], [-10, -10, 10, 10])).toEqual([]);
    expect(routeIssues(walker, [], [-1, -1, 2, 1]).length).toBeGreaterThan(0);
  });
});

import { describe, expect, it } from 'vitest';
import type { FloorId } from '@/contracts';
import { createRegistry, isActivityModule, isSceneModule } from './registry';

const Noop = () => null;
const floorsOff = Object.fromEntries(
  ['G', 'cafe1', '1', '2', '3', 'cafe2', '4', '5', '6', '7', 'roof'].map((id) => [id, false]),
) as Record<FloorId, boolean>;

const scene = (id: string, spawn = true) => ({
  default: {
    id,
    Scene: Noop,
    anchors: spawn ? [{ id: 'spawn', position: [0, 0, 0], rotationY: 0 }] : [],
    colliders: [],
    map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
  },
});

const activity = (id: string, floor: string) => ({
  default: { id, floor, title: id, Component: Noop },
});

describe('guards', () => {
  it('accepts valid modules and rejects junk', () => {
    expect(isSceneModule(scene('G').default)).toBe(true);
    expect(isSceneModule({ id: 'G' })).toBe(false);
    expect(isSceneModule(null)).toBe(false);
    expect(isActivityModule(activity('quiz', '1').default)).toBe(true);
    expect(isActivityModule(activity('quiz', 'nope').default)).toBe(false);
  });
});

describe('createRegistry', () => {
  it('registers scenes and activities from modules with zero manual wiring', () => {
    const reg = createRegistry(
      { '../scenes/tower/floors/01-quiz/index.ts': scene('1') },
      { '../activities/quiz/index.ts': activity('quiz', '1') },
      { floors: { ...floorsOff, '1': true } },
    );
    expect(reg.getFloor('1')?.id).toBe('1');
    expect(reg.getScene('1')?.id).toBe('1');
    expect(reg.getActivity('quiz')?.floor).toBe('1');
    expect(reg.getActivities('1')).toHaveLength(1);
    expect(reg.getActivities('2')).toHaveLength(0);
    expect(reg.getRegistryIssues()).toEqual([]);
  });

  it('lists floors in lift order and hides flagged-off floors', () => {
    const reg = createRegistry(
      {
        a: scene('roof'),
        b: scene('3'),
        c: scene('G'),
        d: scene('1'),
      },
      {},
      { floors: { ...floorsOff, G: true, '3': true, roof: true } },
    );
    expect(reg.listFloors().map((f) => f.id)).toEqual(['G', '3', 'roof']);
    expect(reg.listFloors({ includeDisabled: true }).map((f) => f.id)).toEqual([
      'G',
      '1',
      '3',
      'roof',
    ]);
  });

  it('ignores modules without a default export (barrels)', () => {
    const reg = createRegistry({ '../scenes/avatar/components/index.ts': { Helper: Noop } }, {});
    expect(reg.getRegistryIssues()).toEqual([]);
  });

  it('reports invalid modules, missing spawn anchors and duplicate ids', () => {
    const reg = createRegistry(
      {
        bad: { default: { id: 'x' } },
        nospawn: scene('2', false),
        one: scene('G'),
        two: scene('G'),
      },
      { dupA: activity('quiz', '1'), dupB: activity('quiz', '1'), bad: activity('z', 'nope') },
    );
    const messages = reg.getRegistryIssues().map((i) => i.message);
    expect(messages).toHaveLength(5);
    expect(messages.some((m) => m.includes('not a valid SceneModule'))).toBe(true);
    expect(messages.some((m) => m.includes('"spawn"'))).toBe(true);
    expect(messages.some((m) => m.includes('duplicate scene id "G"'))).toBe(true);
    expect(messages.some((m) => m.includes('duplicate activity id "quiz"'))).toBe(true);
    expect(messages.some((m) => m.includes('not a valid ActivityModule'))).toBe(true);
    expect(reg.getFloor('G')).toBeDefined();
    expect(reg.getFloor('2')).toBeUndefined();
  });
});

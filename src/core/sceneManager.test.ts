import { describe, expect, it, vi } from 'vitest';
import type { SceneId } from '@/contracts';
import {
  DEFAULT_TIMINGS,
  INSTANT_TIMINGS,
  createTransitioner,
  isSceneId,
  type TransitionDeps,
} from './sceneManager';

function harness(initial: SceneId = 'landing') {
  const log: string[] = [];
  let scene = initial;
  const deps: TransitionDeps = {
    getScene: () => scene,
    commit: (s, spawn) => {
      scene = s;
      log.push(`commit:${s}@${spawn}`);
    },
    setFade: (b) => log.push(`fade:${b}`),
    setTransitioning: (on) => log.push(`busy:${on}`),
    announce: (s) => log.push(`announce:${s}`),
    sleep: (ms) => {
      log.push(`sleep:${ms}`);
      return Promise.resolve();
    },
  };
  return { deps, log, scene: () => scene };
}

describe('isSceneId', () => {
  it('accepts known scenes only', () => {
    expect(isSceneId('district')).toBe(true);
    expect(isSceneId('nope')).toBe(false);
    expect(isSceneId(3)).toBe(false);
  });
});

describe('createTransitioner', () => {
  it('runs fade out, swap, announce, fade in in the right order', async () => {
    const h = harness();
    const t = createTransitioner(h.deps, () => DEFAULT_TIMINGS);
    const changed = await t.goTo('district', { spawn: 'from-train' });

    expect(changed).toBe(true);
    expect(h.scene()).toBe('district');
    expect(h.log).toEqual([
      'busy:true',
      'fade:true',
      `sleep:${DEFAULT_TIMINGS.fadeOutMs}`,
      'commit:district@from-train',
      'announce:district',
      `sleep:${DEFAULT_TIMINGS.holdMs}`,
      'fade:false',
      `sleep:${DEFAULT_TIMINGS.fadeInMs}`,
      'fade:false', // finally block always clears the fade
      'busy:false',
    ]);
  });

  it('defaults the spawn anchor to "spawn"', async () => {
    const h = harness();
    await createTransitioner(h.deps, () => INSTANT_TIMINGS).goTo('train');
    expect(h.log).toContain('commit:train@spawn');
  });

  it('ignores a request for the scene that is already active unless forced', async () => {
    const h = harness('district');
    const t = createTransitioner(h.deps, () => INSTANT_TIMINGS);
    expect(await t.goTo('district')).toBe(false);
    expect(h.log).toEqual([]);
    expect(await t.goTo('district', { force: true })).toBe(true);
  });

  it('ignores invalid scene ids', async () => {
    const h = harness();
    const t = createTransitioner(h.deps, () => INSTANT_TIMINGS);
    expect(await t.goTo('mars' as SceneId)).toBe(false);
    expect(h.log).toEqual([]);
  });

  it('ignores overlapping requests while a transition runs, then accepts the next', async () => {
    const h = harness();
    let release: () => void = () => {};
    h.deps.sleep = () => new Promise<void>((r) => (release = r));
    const t = createTransitioner(h.deps, () => DEFAULT_TIMINGS);

    const first = t.goTo('avatar');
    expect(t.isBusy()).toBe(true);
    expect(await t.goTo('district')).toBe(false); // ignored: busy

    // let the first one finish (three sleeps)
    for (let i = 0; i < 3; i++) {
      release();
      await Promise.resolve();
      await Promise.resolve();
    }
    expect(await first).toBe(true);
    expect(t.isBusy()).toBe(false);
    expect(h.scene()).toBe('avatar');

    h.deps.sleep = () => Promise.resolve();
    expect(await t.goTo('district')).toBe(true);
  });

  it('recovers (fade cleared, not busy) if a step throws', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const h = harness();
    h.deps.commit = () => {
      throw new Error('mount failed');
    };
    const t = createTransitioner(h.deps, () => INSTANT_TIMINGS);

    expect(await t.goTo('district')).toBe(false);
    expect(t.isBusy()).toBe(false);
    expect(h.log.at(-2)).toBe('fade:false');
    expect(h.log.at(-1)).toBe('busy:false');
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });
});

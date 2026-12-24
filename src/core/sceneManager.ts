/**
 * Scene manager (A-01). A small state machine: fade to black, swap the active scene, fade back in.
 *
 * The sequencing is pure and injectable so it can be unit tested without timers or React.
 * Use goToScene() from anywhere (doors, lifts, buttons). It never throws.
 */
import type { SceneId } from '@/contracts';
import { emit } from './events';
import { useGameStore } from './store';

export const ALL_SCENES: readonly SceneId[] = [
  'landing',
  'stationPicker',
  'avatar',
  'platform',
  'train',
  'district',
  'tower',
  'roof',
];

export function isSceneId(value: unknown): value is SceneId {
  return typeof value === 'string' && (ALL_SCENES as readonly string[]).includes(value);
}

export interface TransitionTimings {
  fadeOutMs: number;
  /** Pause after the swap so the new scene can mount before the fade-in starts. */
  holdMs: number;
  fadeInMs: number;
}

export const DEFAULT_TIMINGS: TransitionTimings = { fadeOutMs: 320, holdMs: 120, fadeInMs: 320 };
export const INSTANT_TIMINGS: TransitionTimings = { fadeOutMs: 0, holdMs: 0, fadeInMs: 0 };

export interface TransitionDeps {
  getScene: () => SceneId;
  commit: (scene: SceneId, spawnAnchor: string) => void;
  setFade: (black: boolean) => void;
  setTransitioning: (on: boolean) => void;
  announce: (scene: SceneId) => void;
  sleep: (ms: number) => Promise<void>;
}

export interface GoToOptions {
  /** Anchor to start at in the new scene. Defaults to 'spawn'. */
  spawn?: string;
  /** Re-enter even if this scene is already active (for example, to reset it). */
  force?: boolean;
}

export function createTransitioner(deps: TransitionDeps, timings: () => TransitionTimings) {
  let busy = false;

  return {
    isBusy: () => busy,
    /** Resolves true if the scene changed, false if the request was ignored or failed. */
    async goTo(scene: SceneId, options: GoToOptions = {}): Promise<boolean> {
      if (!isSceneId(scene)) return false;
      if (busy) return false;
      if (scene === deps.getScene() && !options.force) return false;

      busy = true;
      deps.setTransitioning(true);
      const t = timings();
      try {
        deps.setFade(true);
        await deps.sleep(t.fadeOutMs);
        deps.commit(scene, options.spawn ?? 'spawn');
        deps.announce(scene);
        await deps.sleep(t.holdMs);
        deps.setFade(false);
        await deps.sleep(t.fadeInMs);
        return true;
      } catch (error) {
        console.error('[sceneManager] transition failed', error);
        return false;
      } finally {
        deps.setFade(false);
        deps.setTransitioning(false);
        busy = false;
      }
    },
  };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const transitioner = createTransitioner(
  {
    getScene: () => useGameStore.getState().scene,
    commit: (scene, spawn) => useGameStore.getState().commitScene(scene, spawn),
    setFade: (black) => useGameStore.getState().setFadeBlack(black),
    setTransitioning: (on) => useGameStore.getState().setTransitioning(on),
    announce: (scene) => emit({ type: 'scene.entered', scene }),
    sleep: (ms) => (ms <= 0 ? Promise.resolve() : new Promise((r) => setTimeout(r, ms))),
  },
  () => (prefersReducedMotion() ? INSTANT_TIMINGS : DEFAULT_TIMINGS),
);

/** Change scene with a fade. Safe to call repeatedly: overlapping requests are ignored. */
export function goToScene(scene: SceneId, options?: GoToOptions): Promise<boolean> {
  return transitioner.goTo(scene, options);
}

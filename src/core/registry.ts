import { flags as defaultFlags } from '@/config/flags';
import type { ActivityModule, FloorId, SceneId, SceneModule } from '@/contracts';
import { FLOOR_ORDER, isFloorId } from './floors';

/**
 * Self-registration. Scenes, floors and activities are discovered by folder convention,
 * so adding one NEVER edits a shared file:
 *
 *   src/scenes/**\/index.{ts,tsx}      default-exports a SceneModule
 *   src/activities/**\/index.{ts,tsx}  default-exports an ActivityModule
 *
 * Rules:
 * - Keep each index.ts LIGHT (static data + React.lazy for heavy components).
 * - A module with no default export (for example a barrel file) is ignored silently.
 * - A default export that is not a valid module is reported in getRegistryIssues().
 */

export interface RegistryIssue {
  path: string;
  message: string;
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

export function isSceneModule(x: unknown): x is SceneModule {
  if (!isObject(x)) return false;
  const { id, Scene, anchors, colliders, map } = x;
  return (
    typeof id === 'string' &&
    (typeof Scene === 'function' || isObject(Scene)) &&
    Array.isArray(anchors) &&
    Array.isArray(colliders) &&
    isObject(map)
  );
}

export function isActivityModule(x: unknown): x is ActivityModule {
  if (!isObject(x)) return false;
  const { id, floor, title, Component } = x;
  return (
    typeof id === 'string' &&
    isFloorId(floor) &&
    typeof title === 'string' &&
    (typeof Component === 'function' || isObject(Component))
  );
}

type GlobResult = Record<string, unknown>;

export function createRegistry(
  sceneModules: GlobResult,
  activityModules: GlobResult,
  flags: { floors: Record<FloorId, boolean> } = defaultFlags,
) {
  const scenes = new Map<SceneModule['id'], SceneModule>();
  const activities = new Map<string, ActivityModule>();
  const issues: RegistryIssue[] = [];

  for (const [path, mod] of Object.entries(sceneModules)) {
    const candidate = isObject(mod) ? mod.default : undefined;
    if (candidate === undefined) continue; // barrel or helper index file
    if (!isSceneModule(candidate)) {
      issues.push({ path, message: 'default export is not a valid SceneModule' });
      continue;
    }
    if (!candidate.anchors.some((a) => a.id === 'spawn')) {
      issues.push({ path, message: `scene "${candidate.id}" has no anchor named "spawn"` });
      continue;
    }
    if (scenes.has(candidate.id)) {
      issues.push({ path, message: `duplicate scene id "${candidate.id}" (first one kept)` });
      continue;
    }
    scenes.set(candidate.id, candidate);
  }

  for (const [path, mod] of Object.entries(activityModules)) {
    const candidate = isObject(mod) ? mod.default : undefined;
    if (candidate === undefined) continue;
    if (!isActivityModule(candidate)) {
      issues.push({ path, message: 'default export is not a valid ActivityModule' });
      continue;
    }
    if (activities.has(candidate.id)) {
      issues.push({ path, message: `duplicate activity id "${candidate.id}" (first one kept)` });
      continue;
    }
    activities.set(candidate.id, candidate);
  }

  const getScene = (id: SceneId | FloorId): SceneModule | undefined => scenes.get(id);

  const getFloor = (id: FloorId): SceneModule | undefined => scenes.get(id);

  /** Floors in lift order. Floors whose flag is false are hidden unless includeDisabled is set. */
  const listFloors = (options: { includeDisabled?: boolean } = {}): SceneModule[] =>
    FLOOR_ORDER.flatMap((id) => {
      const floor = scenes.get(id);
      if (!floor) return [];
      return options.includeDisabled || flags.floors[id] ? [floor] : [];
    });

  const getActivities = (floor?: FloorId): ActivityModule[] =>
    [...activities.values()].filter((a) => floor === undefined || a.floor === floor);

  const getActivity = (id: string): ActivityModule | undefined => activities.get(id);

  const getRegistryIssues = (): RegistryIssue[] => [...issues];

  return { getScene, getFloor, listFloors, getActivities, getActivity, getRegistryIssues };
}

const registry = createRegistry(
  import.meta.glob<unknown>('../scenes/**/index.{ts,tsx}', { eager: true }),
  import.meta.glob<unknown>('../activities/**/index.{ts,tsx}', { eager: true }),
);

export const { getScene, getFloor, listFloors, getActivities, getActivity, getRegistryIssues } =
  registry;

if (import.meta.env.DEV) {
  for (const issue of registry.getRegistryIssues()) {
    console.error(`[registry] ${issue.path}: ${issue.message}`);
  }
}

// Shared contract. TYPES ONLY. What every scene / floor must provide.
import type { ComponentType } from 'react';
import type { AABB, FloorId, SceneId, Vec3 } from './ids';

export interface SceneAnchor {
  id: string;
  position: Vec3;
  rotationY: number;
}

/** Consumed by the minimap UI (Workstream D). */
export interface MapDef {
  /** minX, minZ, maxX, maxZ */
  bounds: [number, number, number, number];
  walls: AABB[];
  pois: {
    id: string;
    label: string;
    position: Vec3;
    kind: 'door' | 'npc' | 'activity' | 'landmark';
  }[];
}

/**
 * Every scene/floor index.ts default-exports one of these.
 * Keep index.ts LIGHT: static data plus `Scene: lazy(() => import('./Scene'))`,
 * so the registry can load all manifests eagerly while heavy 3D code stays split.
 * `anchors` must include one named 'spawn'.
 */
export interface SceneModule {
  id: SceneId | FloorId;
  /** 3D content. Rendered INSIDE the react-three-fiber Canvas. */
  Scene: ComponentType;
  /** Optional DOM UI for this scene (menus, buttons, captions). Rendered above the canvas. (CCR-A-1) */
  Overlay?: ComponentType;
  anchors: SceneAnchor[];
  colliders: AABB[];
  map: MapDef;
}

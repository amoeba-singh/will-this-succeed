import { lazy } from 'react';
import type { SceneModule } from '@/contracts';

// Keep this file light: static data plus lazy components.
const tower: SceneModule = {
  id: 'tower',
  Scene: lazy(() => import('./TowerShell')),
  Overlay: lazy(() => import('./TowerOverlay')),
  anchors: [{ id: 'spawn', position: [0, 0, 0], rotationY: 0 }],
  colliders: [],
  map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
};

export default tower;

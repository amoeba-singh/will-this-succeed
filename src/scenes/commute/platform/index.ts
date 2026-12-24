import { lazy } from 'react';
import type { SceneModule } from '@/contracts';

// Keep this file light: static data plus lazy components.
const platform: SceneModule = {
  id: 'platform',
  Scene: lazy(() => import('./PlatformScene')),
  Overlay: lazy(() => import('./PlatformOverlay')),
  anchors: [{ id: 'spawn', position: [0.6, 0, 1.3], rotationY: Math.PI }],
  colliders: [],
  map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
};

export default platform;

import { lazy } from 'react';
import type { SceneModule } from '@/contracts';

// Keep this file light: static data plus lazy components, so heavy 3D code is split into its own chunk.
const landing: SceneModule = {
  id: 'landing',
  Scene: lazy(() => import('./LandingScene')),
  Overlay: lazy(() => import('./LandingOverlay')),
  anchors: [{ id: 'spawn', position: [-4, 7, 40], rotationY: 0 }],
  colliders: [],
  map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
};

export default landing;

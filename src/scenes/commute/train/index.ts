import { lazy } from 'react';
import type { SceneModule } from '@/contracts';

// Keep this file light: static data plus lazy components.
const train: SceneModule = {
  id: 'train',
  Scene: lazy(() => import('./TrainScene')),
  Overlay: lazy(() => import('./TrainOverlay')),
  anchors: [{ id: 'spawn', position: [-2.3, 1.5, 2.9], rotationY: 0 }],
  colliders: [],
  map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
};

export default train;

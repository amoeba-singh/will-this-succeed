import { lazy } from 'react';
import type { SceneModule } from '@/contracts';

// Keep this file light: static data plus lazy components.
const stationPicker: SceneModule = {
  id: 'stationPicker',
  // The picker reuses the landing skyline as its backdrop.
  Scene: lazy(() => import('@/scenes/landing/LandingScene')),
  Overlay: lazy(() => import('./StationPickerOverlay')),
  anchors: [{ id: 'spawn', position: [-4, 7, 40], rotationY: 0 }],
  colliders: [],
  map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
};

export default stationPicker;

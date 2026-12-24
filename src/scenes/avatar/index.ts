import { lazy } from 'react';
import type { SceneModule } from '@/contracts';

// Keep this file light: static data plus lazy components.
const avatar: SceneModule = {
  id: 'avatar',
  Scene: lazy(() => import('./AvatarScene')),
  Overlay: lazy(() => import('./AvatarOverlay')),
  anchors: [{ id: 'spawn', position: [0, 1.35, 5.2], rotationY: 0 }],
  colliders: [],
  map: { bounds: [0, 0, 1, 1], walls: [], pois: [] },
};

export default avatar;

import { lazy } from 'react';
import type { SceneModule } from '@/contracts';
import { ANCHORS, COLLIDERS, MAP } from './layout';

// Keep this file light: static data plus lazy components.
const tradingFloor: SceneModule = {
  id: '3',
  Scene: lazy(() => import('./TradingFloorScene')),
  anchors: ANCHORS,
  colliders: COLLIDERS,
  map: MAP,
};

export default tradingFloor;

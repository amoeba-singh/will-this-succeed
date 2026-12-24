import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const chaos: ActivityModule = {
  id: 'chaos',
  floor: '5',
  title: 'Chaos Arcade',
  Component: lazy(() => import('./ChaosActivity')),
};

export default chaos;

import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const charts: ActivityModule = {
  id: 'charts',
  floor: '2',
  title: 'Chart Academy',
  Component: lazy(() => import('./ChartsActivity')),
};

export default charts;

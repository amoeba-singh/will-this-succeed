import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const history: ActivityModule = {
  id: 'history',
  floor: '6',
  title: 'History Gallery',
  Component: lazy(() => import('./HistoryActivity')),
};

export default history;

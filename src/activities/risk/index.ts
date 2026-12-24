import { lazy } from 'react';
import type { ActivityModule } from '@/contracts';

// Keep this file light: static data plus a lazy component.
const risk: ActivityModule = {
  id: 'risk',
  floor: '4',
  title: 'Risk Lab',
  Component: lazy(() => import('./RiskActivity')),
};

export default risk;

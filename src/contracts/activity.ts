// Shared contract. TYPES ONLY.
import type { ComponentType } from 'react';
import type { FloorId } from './ids';

export interface ActivityResult {
  score?: number;
  maxScore?: number;
  /** true grants the floor's passport stamp. */
  stamp: boolean;
  /** Shown in the result card. */
  takeaway?: string;
}

export interface ActivityProps {
  onComplete: (result: ActivityResult) => void;
  onExit: () => void;
}

export interface ActivityModule {
  /** e.g. 'quiz', 'fno' */
  id: string;
  floor: FloorId;
  title: string;
  /** Rendered by the UI host (Workstream D) as an overlay. Prefer `lazy(() => import(...))`. */
  Component: ComponentType<ActivityProps>;
}

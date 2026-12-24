import { useGameStore } from '@/core/store';

/**
 * Open or close an activity overlay (D-02). Any interactable can call `openActivityById('quiz')`.
 * Movement is frozen while an activity is open and restored when it closes.
 */
export function openActivityById(id: string): void {
  const s = useGameStore.getState();
  if (s.activeActivity) return;
  s.openActivity(id);
  s.setControlsEnabled(false);
}

export function closeActivity(): void {
  const s = useGameStore.getState();
  if (!s.activeActivity) return;
  s.openActivity(undefined);
  s.setControlsEnabled(true);
}

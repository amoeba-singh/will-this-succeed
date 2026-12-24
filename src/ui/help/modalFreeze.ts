import { useEffect } from 'react';
import { useGameStore } from '@/core/store';

/** Stops the player walking while a modal is open, and gives control back when it closes. */
export function useFreezeWhile(open: boolean): void {
  useEffect(() => {
    if (!open) return;
    const wasOn = useGameStore.getState().controlsEnabled;
    if (wasOn) useGameStore.getState().setControlsEnabled(false);
    return () => {
      if (wasOn) useGameStore.getState().setControlsEnabled(true);
    };
  }, [open]);
}

/** True when a global hotkey may act: nothing is being typed into, and no modifier is held. */
export function hotkeyAllowed(e: KeyboardEvent): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const el = e.target;
  if (el instanceof HTMLElement) {
    if (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return false;
  }
  return true;
}

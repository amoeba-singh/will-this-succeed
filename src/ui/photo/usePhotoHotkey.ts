import { useEffect } from 'react';
import { useGameStore } from '@/core/store';
import { hotkeyAllowed } from '../help/modalFreeze';

/** Hotkey O toggles photo mode (D-06). The HUD hides; walking and looking stay on. */
export function usePhotoHotkey(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useGameStore.getState();
      if (e.code === 'Escape' && s.photoMode) {
        s.setPhotoMode(false);
        return;
      }
      if (e.code !== 'KeyO' || !hotkeyAllowed(e)) return;
      if (s.activeActivity || s.passportOpen || s.helpOpen) return;
      s.setPhotoMode(!s.photoMode);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

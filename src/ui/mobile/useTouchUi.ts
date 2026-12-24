import { useEffect, useSyncExternalStore } from 'react';
import { setTouchAim } from '@/core/interactables';
import { detectTouch, wantsTouchUi } from '@/core/player/touchInput';

let on = false;
let started = false;
const listeners = new Set<() => void>();

function set(next: boolean): void {
  if (next === on) return;
  on = next;
  document.body.classList.toggle('touch-ui', on);
  setTouchAim(on);
  listeners.forEach((l) => l());
}

/** Starts detection once: a good guess at load, and certainty on the first real touch. */
function start(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  const mm = (q: string) => typeof window.matchMedia === 'function' && window.matchMedia(q).matches;
  set(
    wantsTouchUi(
      window.location.search,
      detectTouch({
        coarse: mm('(pointer: coarse)') || mm('(any-pointer: coarse)'),
        noHover: mm('(hover: none)'),
        touchPoints: navigator.maxTouchPoints || 0,
        width: window.innerWidth,
      }),
    ),
  );
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') set(true);
    },
    { passive: true },
  );
}

/** True when this device needs on-screen controls (no keyboard). Also tags <body> for CSS. */
export function useTouchUi(): boolean {
  useEffect(start, []);
  start();
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => on,
    () => false,
  );
}

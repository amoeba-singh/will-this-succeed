import { useEffect, useRef, type MutableRefObject } from 'react';
import { triggerInteract } from '../interactables';
import type { Keys } from './movement';

export interface InputState {
  keys: Keys;
  run: boolean;
}

const MAP: Record<string, keyof Keys> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'back',
  ArrowDown: 'back',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

const typingTarget = (e: Event): boolean => {
  const el = e.target;
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName);
};

/** Tracks WASD/arrows, Shift and E. Ignores keys while typing and clears on window blur. */
export function usePlayerInput(): MutableRefObject<InputState> {
  const state = useRef<InputState>({
    keys: { forward: false, back: false, left: false, right: false },
    run: false,
  });

  useEffect(() => {
    const s = state.current;
    const clear = () => {
      s.keys.forward = s.keys.back = s.keys.left = s.keys.right = false;
      s.run = false;
    };
    const down = (e: KeyboardEvent) => {
      if (typingTarget(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      const dir = MAP[e.code];
      if (dir) {
        s.keys[dir] = true;
        e.preventDefault();
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') s.run = true;
      else if (e.code === 'KeyE' && !e.repeat) triggerInteract();
    };
    const up = (e: KeyboardEvent) => {
      const dir = MAP[e.code];
      if (dir) s.keys[dir] = false;
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') s.run = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      clear();
    };
  }, []);

  return state;
}

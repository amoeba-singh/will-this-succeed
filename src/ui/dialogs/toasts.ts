import { useSyncExternalStore } from 'react';

/** Tiny toast queue (D-02). `toast('text')` from anywhere; the HUD renders them. */
export interface Toast {
  id: number;
  text: string;
  kind: 'info' | 'success';
}

const MAX_VISIBLE = 3;
export const TOAST_MS = 4200;

let items: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emitChange = () => listeners.forEach((l) => l());

export function dismissToast(id: number): void {
  const before = items.length;
  items = items.filter((t) => t.id !== id);
  if (items.length !== before) emitChange();
}

export function toast(text: string, kind: Toast['kind'] = 'info'): number {
  const id = nextId++;
  items = [...items, { id, text, kind }].slice(-MAX_VISIBLE);
  emitChange();
  setTimeout(() => dismissToast(id), TOAST_MS);
  return id;
}

export function getToasts(): Toast[] {
  return items;
}

export function clearToasts(): void {
  items = [];
  emitChange();
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getToasts,
    getToasts,
  );
}

import { useSyncExternalStore } from 'react';
import type { Interactable } from '@/contracts';

/**
 * Interactable system (A-06). Scenes register things the player can use; the controller asks for
 * the best candidate every frame and the E prompt shows it. Pure picking logic is exported.
 */
const registry = new Map<string, Interactable>();
let current: Interactable | undefined;
/** On touch screens there is no aiming: anything in reach can be used. */
let touchAim = false;
export function setTouchAim(on: boolean): void {
  touchAim = on;
}
const listeners = new Set<() => void>();

export function registerInteractable(item: Interactable): () => void {
  registry.set(item.id, item);
  return () => {
    registry.delete(item.id);
    if (current?.id === item.id) setCurrent(undefined);
  };
}

export function listInteractables(): Interactable[] {
  return [...registry.values()];
}

/**
 * Nearest interactable in range. The player must roughly face it unless very close.
 * `facingYaw`: direction the avatar faces, forward = (sin, cos).
 */
export function pickInteractable(
  items: readonly Interactable[],
  x: number,
  z: number,
  facingYaw: number,
  anyDirection = false,
): Interactable | undefined {
  let best: Interactable | undefined;
  let bestDist = Infinity;
  const fx = Math.sin(facingYaw);
  const fz = Math.cos(facingYaw);
  for (const it of items) {
    const dx = it.position[0] - x;
    const dz = it.position[2] - z;
    const dist = Math.hypot(dx, dz);
    if (dist > it.radius) continue;
    if (dist > 1.2 && !anyDirection) {
      const dot = (dx * fx + dz * fz) / dist;
      if (dot < 0.2) continue;
    }
    if (dist < bestDist) {
      best = it;
      bestDist = dist;
    }
  }
  return best;
}

function setCurrent(item: Interactable | undefined): void {
  if (current?.id === item?.id) return;
  current = item;
  listeners.forEach((l) => l());
}

/** Called by the player controller each frame. Cheap: only notifies React when the pick changes. */
export function updateInteractable(x: number, z: number, facingYaw: number): void {
  setCurrent(pickInteractable(listInteractables(), x, z, facingYaw, touchAim));
}

export function clearInteractable(): void {
  setCurrent(undefined);
}

export function triggerInteract(): void {
  current?.onInteract();
}

export function useCurrentInteractable(): Interactable | undefined {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
    () => current,
  );
}

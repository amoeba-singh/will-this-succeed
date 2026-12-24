import { clearSave, type StorageLike } from '@/core/persistence';

/** Every localStorage key this app owns. Anything not prefixed `ns.` is left alone. */
export const OWNED_PREFIX = 'ns.';

/** Remove the save and every other `ns.*` key (F&O board, guestbook, time capsule). */
export function resetProgress(
  storage: (StorageLike & { length: number; key(i: number): string | null }) | undefined,
): number {
  if (!storage) return 0;
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && k.startsWith(OWNED_PREFIX)) keys.push(k);
  }
  clearSave(storage);
  for (const k of keys) storage.removeItem(k);
  return keys.length;
}

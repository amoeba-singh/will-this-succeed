import type { FloorId } from '@/contracts';
import { emit } from '@/core/events';
import { useGameStore } from '@/core/store';
import { t } from '@/core/copy';
import { toast } from '@/ui/dialogs/toasts';

/** Floors that give a stamp. The roof holds the secret instead. */
export const STAMP_FLOORS: readonly FloorId[] = ['G', '1', '2', '3', '4', '5', '6', '7'];

/** The roof opens once every stamp floor has its stamp. */
export const roofUnlocked = (stamps: readonly FloorId[]): boolean => stampProgress(stamps).complete;

export function stampProgress(stamps: readonly FloorId[]): {
  have: number;
  total: number;
  complete: boolean;
} {
  const have = STAMP_FLOORS.filter((f) => stamps.includes(f)).length;
  return { have, total: STAMP_FLOORS.length, complete: have === STAMP_FLOORS.length };
}

/**
 * Grants a floor's stamp (D-04). Safe to call repeatedly. Emits `passport.stamped` and shows a
 * toast only the first time. Returns true if the stamp was new.
 */
export function awardStamp(floor: FloorId): boolean {
  if (!STAMP_FLOORS.includes(floor)) return false;
  const isNew = useGameStore.getState().addStamp(floor);
  if (!isNew) return false;
  emit({ type: 'passport.stamped', floor });
  const progress = stampProgress(useGameStore.getState().stamps);
  toast(t('passport.toast.new', { name: t(`tower.floors.${floor}`) }), 'success');
  if (progress.complete) toast(t('passport.toast.all'), 'success');
  return true;
}

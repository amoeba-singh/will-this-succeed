/** Decides whether to show the "best on a laptop" notice (D-16). Pure so it can be tested. */
export interface DeviceHints {
  width: number;
  coarsePointer: boolean;
}

export const NARROW = 640;
export const TABLET = 1000;

/** Phones are narrow; tablets and touch-only laptops have a coarse pointer and no keyboard. */
export function isLikelyMobile({ width, coarsePointer }: DeviceHints): boolean {
  return width < NARROW || (coarsePointer && width < TABLET);
}

export const DISMISS_KEY = 'ns.mobileNotice.v1';

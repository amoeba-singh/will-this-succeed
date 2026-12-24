import type { AvatarConfig } from '@/contracts';

/**
 * Avatar catalog (B-04). Numbers in AvatarConfig are indices into these lists.
 * Labels live in src/data/copy/journey.json under `avatar.*` using each entry's `key`.
 * Adding an option = append to a list (never reorder: saved avatars store indices) and add its label.
 */
export interface BodyOption {
  key: string;
  /** Horizontal scale of torso and limbs. */
  width: number;
  /** Overall height multiplier. */
  height: number;
}

export const BODIES: readonly BodyOption[] = [
  { key: 'regular', width: 1, height: 1 },
  { key: 'slim', width: 0.86, height: 1.04 },
  { key: 'broad', width: 1.18, height: 0.98 },
  { key: 'compact', width: 1.05, height: 0.9 },
];

export const SKIN_TONES: readonly string[] = [
  '#f6d5b8',
  '#e8b894',
  '#d49a6a',
  '#b97a4d',
  '#8d5a37',
  '#5e3a22',
];

export type HairStyleKey =
  'short' | 'sidePart' | 'curly' | 'long' | 'ponytail' | 'bun' | 'buzz' | 'bald';

export const HAIR_STYLES: readonly { key: HairStyleKey }[] = [
  { key: 'short' },
  { key: 'sidePart' },
  { key: 'curly' },
  { key: 'long' },
  { key: 'ponytail' },
  { key: 'bun' },
  { key: 'buzz' },
  { key: 'bald' },
];

export const HAIR_COLORS: readonly string[] = [
  '#17120f',
  '#3b2417',
  '#6b4423',
  '#a9753b',
  '#7d7d85',
  '#b8402c',
];

export type Outfit = AvatarConfig['outfit'];

export const OUTFITS: readonly { key: Outfit; color: string; trim: string }[] = [
  { key: 'shirt', color: '#dfe6ee', trim: '#9fb1c4' },
  { key: 'kurta', color: '#e9b44c', trim: '#a8472f' },
  { key: 'hoodie', color: '#3d5a80', trim: '#2a3f5c' },
  { key: 'saree', color: '#b3315a', trim: '#e9b44c' },
  { key: 'blazer', color: '#46566e', trim: '#c9a24b' },
];

export const LANYARD_COLORS: readonly string[] = [
  '#efb65d',
  '#e4572e',
  '#3fa796',
  '#4c8bf5',
  '#b36bd1',
  '#f2f2f2',
];

export const ACCESSORY_KEYS = ['backpack', 'specs', 'tie', 'chai'] as const;
export type AccessoryKey = (typeof ACCESSORY_KEYS)[number];

const clampIndex = (value: unknown, length: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(length - 1, Math.max(0, Math.trunc(value)));
};

export const bodyOf = (c: Pick<AvatarConfig, 'body'>) => BODIES[clampIndex(c.body, BODIES.length)]!;
export const skinOf = (c: Pick<AvatarConfig, 'skin'>) =>
  SKIN_TONES[clampIndex(c.skin, SKIN_TONES.length)]!;
export const hairStyleOf = (c: Pick<AvatarConfig, 'hairStyle'>) =>
  HAIR_STYLES[clampIndex(c.hairStyle, HAIR_STYLES.length)]!;
export const hairColorOf = (c: Pick<AvatarConfig, 'hairColor'>) =>
  HAIR_COLORS[clampIndex(c.hairColor, HAIR_COLORS.length)]!;
export const outfitOf = (c: Pick<AvatarConfig, 'outfit'>) =>
  OUTFITS.find((o) => o.key === c.outfit) ?? OUTFITS[0]!;

const HEX = /^#[0-9a-f]{6}$/i;

/** Forces any value (old save, hand-edited storage) into a valid AvatarConfig. */
export function sanitiseAvatar(input: unknown, fallback: AvatarConfig): AvatarConfig {
  if (typeof input !== 'object' || input === null) return fallback;
  const r = input as Partial<Record<keyof AvatarConfig, unknown>>;
  const acc =
    typeof r.accessories === 'object' && r.accessories !== null
      ? (r.accessories as Partial<Record<AccessoryKey, unknown>>)
      : {};
  return {
    body: clampIndex(r.body ?? fallback.body, BODIES.length),
    skin: clampIndex(r.skin ?? fallback.skin, SKIN_TONES.length),
    hairStyle: clampIndex(r.hairStyle ?? fallback.hairStyle, HAIR_STYLES.length),
    hairColor: clampIndex(r.hairColor ?? fallback.hairColor, HAIR_COLORS.length),
    outfit: OUTFITS.some((o) => o.key === r.outfit) ? (r.outfit as Outfit) : fallback.outfit,
    lanyard: typeof r.lanyard === 'string' && HEX.test(r.lanyard) ? r.lanyard : fallback.lanyard,
    accessories: {
      backpack: typeof acc.backpack === 'boolean' ? acc.backpack : fallback.accessories.backpack,
      specs: typeof acc.specs === 'boolean' ? acc.specs : fallback.accessories.specs,
      tie: typeof acc.tie === 'boolean' ? acc.tie : fallback.accessories.tie,
      chai: typeof acc.chai === 'boolean' ? acc.chai : fallback.accessories.chai,
    },
  };
}

/** A random but sensible avatar. `rand` is injectable for tests. */
export function randomAvatar(rand: () => number = Math.random): AvatarConfig {
  const pick = (n: number) => Math.min(n - 1, Math.floor(rand() * n));
  return {
    body: pick(BODIES.length),
    skin: pick(SKIN_TONES.length),
    hairStyle: pick(HAIR_STYLES.length),
    hairColor: pick(HAIR_COLORS.length),
    outfit: OUTFITS[pick(OUTFITS.length)]!.key,
    lanyard: LANYARD_COLORS[pick(LANYARD_COLORS.length)]!,
    accessories: {
      backpack: rand() < 0.5,
      specs: rand() < 0.35,
      tie: rand() < 0.3,
      chai: rand() < 0.5,
    },
  };
}

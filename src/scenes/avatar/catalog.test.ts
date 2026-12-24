import { describe, expect, it } from 'vitest';
import { DEFAULT_AVATAR } from '@/core/store/avatar';
import copy from '@/data/copy/journey.json';
import {
  ACCESSORY_KEYS,
  BODIES,
  HAIR_COLORS,
  HAIR_STYLES,
  LANYARD_COLORS,
  OUTFITS,
  SKIN_TONES,
  randomAvatar,
  sanitiseAvatar,
} from './catalog';

describe('avatar catalog', () => {
  it('has a label in journey.json for every option key', () => {
    const a = copy.avatar;
    BODIES.forEach((o) => expect(a.body).toHaveProperty(o.key));
    HAIR_STYLES.forEach((o) => expect(a.hair).toHaveProperty(o.key));
    OUTFITS.forEach((o) => expect(a.outfit).toHaveProperty(o.key));
    ACCESSORY_KEYS.forEach((k) => expect(a.accessory).toHaveProperty(k));
  });

  it('every colour is a 6 digit hex', () => {
    for (const c of [...SKIN_TONES, ...HAIR_COLORS, ...LANYARD_COLORS])
      expect(c).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('the default avatar is already valid', () => {
    expect(sanitiseAvatar(DEFAULT_AVATAR, DEFAULT_AVATAR)).toEqual(DEFAULT_AVATAR);
  });

  it('sanitise repairs out-of-range and wrong-type values', () => {
    const bad = {
      body: 99,
      skin: -3,
      hairStyle: 'x',
      hairColor: 2.7,
      outfit: 'spacesuit',
      lanyard: 'red',
      accessories: { backpack: 'yes', specs: true },
    };
    const out = sanitiseAvatar(bad, DEFAULT_AVATAR);
    expect(out.body).toBe(BODIES.length - 1);
    expect(out.skin).toBe(0);
    expect(out.hairStyle).toBe(DEFAULT_AVATAR.hairStyle);
    expect(out.hairColor).toBe(2);
    expect(out.outfit).toBe(DEFAULT_AVATAR.outfit);
    expect(out.lanyard).toBe(DEFAULT_AVATAR.lanyard);
    expect(out.accessories.backpack).toBe(DEFAULT_AVATAR.accessories.backpack);
    expect(out.accessories.specs).toBe(true);
  });

  it('sanitise of junk returns the fallback', () => {
    expect(sanitiseAvatar(null, DEFAULT_AVATAR)).toBe(DEFAULT_AVATAR);
    expect(sanitiseAvatar(7, DEFAULT_AVATAR)).toBe(DEFAULT_AVATAR);
  });

  it('randomAvatar is always valid, across extreme random values', () => {
    for (const v of [0, 0.4999, 0.9999999]) {
      const a = randomAvatar(() => v);
      expect(sanitiseAvatar(a, DEFAULT_AVATAR)).toEqual(a);
    }
  });
});

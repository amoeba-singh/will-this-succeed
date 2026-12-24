import { describe, expect, it } from 'vitest';
import type { BatchMember } from '@/contracts';
import placeholders from '@/data/membersPlaceholder.json';
import { loadMembers, shownName, shownOneLiner, shownPhoto, shownQuote } from './members';

const base: BatchMember = {
  id: 'x',
  name: 'Real Name',
  nickname: 'Nick',
  desk: 'A1',
  oneLiner: 'Line',
  favouriteMemory: 'Memory',
  photo: 'p.jpg',
  consent: { name: true, photo: true, quote: true },
};

describe('member consent gating', () => {
  it('shows nothing without consent', () => {
    const none = { ...base, consent: { name: false, photo: false, quote: false } };
    expect(shownName(none)).toBeNull();
    expect(shownQuote(none)).toBeNull();
    expect(shownOneLiner(none)).toBeNull();
    expect(shownPhoto(none)).toBeNull();
  });
  it('shows each field only with its own flag', () => {
    expect(shownName({ ...base, consent: { name: true, photo: false, quote: false } })).toBe(
      'Nick',
    );
    expect(shownPhoto({ ...base, consent: { name: false, photo: true, quote: false } })).toBe(
      'p.jpg',
    );
    expect(shownQuote({ ...base, consent: { name: false, photo: false, quote: true } })).toBe(
      'Memory',
    );
    expect(
      shownQuote({ ...base, consent: { name: false, photo: false, quote: false } }),
    ).toBeNull();
  });
  it('falls back to the real name when there is no nickname', () => {
    expect(shownName({ ...base, nickname: undefined })).toBe('Real Name');
  });
  it('uses placeholders only when there is no real data', () => {
    expect(loadMembers([], placeholders as BatchMember[]).length).toBe(placeholders.length);
    expect(loadMembers([base], placeholders as BatchMember[])).toEqual([base]);
  });
  it('placeholders are clearly fictional and ready to display', () => {
    for (const m of placeholders as BatchMember[]) {
      expect(m.name).toMatch(/^Member \d+$/);
      expect(m.photo).toBeUndefined();
      if (m.consent.quote) expect(shownQuote(m)).toBeTruthy();
      else expect(shownQuote(m)).toBeNull();
    }
    expect(placeholders).toHaveLength(32);
    expect(placeholders.filter((m) => !m.consent.name).length).toBeGreaterThan(0);
  });
});

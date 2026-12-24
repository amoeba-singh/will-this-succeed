import { describe, expect, it } from 'vitest';
import { MAX_INVITE_NAME, parseInvite } from './invite';

describe('parseInvite', () => {
  it('returns undefined when there is no usable name', () => {
    expect(parseInvite('')).toBeUndefined();
    expect(parseInvite('?x=1')).toBeUndefined();
    expect(parseInvite('?from=')).toBeUndefined();
    expect(parseInvite('?from=%20%20')).toBeUndefined();
    expect(parseInvite('?from=%F0%9F%8E%89')).toBeUndefined(); // emoji only
  });

  it('reads a simple name', () => {
    expect(parseInvite('?from=Rahul')).toBe('Rahul');
  });

  it('title-cases an all-lowercase name but leaves mixed case alone', () => {
    expect(parseInvite('?from=rahul%20sharma')).toBe('Rahul Sharma');
    expect(parseInvite("?from=anne-marie%20o'neil")).toBe("Anne-Marie O'Neil");
    expect(parseInvite('?from=McDonald')).toBe('McDonald');
    expect(parseInvite('?from=PRIYA')).toBe('PRIYA');
  });

  it('keeps Devanagari names intact, including vowel signs (combining marks)', () => {
    for (const name of ['राहुल', 'प्रिया शर्मा', 'अमित']) {
      expect(parseInvite('?from=' + encodeURIComponent(name))).toBe(name);
    }
  });

  it('strips markup and symbols so nothing script-like survives', () => {
    const out = parseInvite('?from=' + encodeURIComponent('<script>alert(1)</script>'));
    expect(out).toBeDefined();
    expect(out).not.toMatch(/[<>()/]/);
  });

  it('collapses whitespace and caps the length', () => {
    expect(parseInvite('?from=a%20%20%20b')).toBe('A B');
    const long = parseInvite('?from=' + 'x'.repeat(200));
    expect(long).toHaveLength(MAX_INVITE_NAME);
  });

  it('never leaves a trailing space after truncation', () => {
    const name = 'a'.repeat(MAX_INVITE_NAME - 1) + ' b';
    const out = parseInvite('?from=' + encodeURIComponent(name));
    expect(out).toBe(out?.trim());
  });
});

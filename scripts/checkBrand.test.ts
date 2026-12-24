import { describe, expect, it } from 'vitest';
import { findHits, parseDenylist } from './checkBrand';

describe('parseDenylist', () => {
  it('ignores blanks and comments and trims', () => {
    expect(parseDenylist('# note\n\n  Acme Corp  \nfoo\r\n')).toEqual(['Acme Corp', 'foo']);
  });
});

describe('findHits', () => {
  it('matches case-insensitively and reports line numbers', () => {
    const hits = findHits('a.ts', 'ok\nWelcome to ACME corp\nfine', ['acme corp']);
    expect(hits).toEqual([{ file: 'a.ts', line: 2, term: 'acme corp' }]);
  });

  it('returns nothing when clean', () => {
    expect(findHits('a.ts', 'nothing here', ['secret'])).toEqual([]);
  });

  it('reports every term on a line', () => {
    expect(findHits('a.ts', 'alpha beta', ['alpha', 'beta'])).toHaveLength(2);
  });
});

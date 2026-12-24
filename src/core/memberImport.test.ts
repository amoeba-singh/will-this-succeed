import { describe, expect, it } from 'vitest';
import { importMembers, isYes, parseCsv } from './memberImport';

const HEADER =
  'id,name,nickname,desk,oneLiner,favouriteMemory,award,photo,consentName,consentPhoto,consentQuote';

describe('csv parsing', () => {
  it('handles quotes, commas, doubled quotes and newlines in cells', () => {
    expect(parseCsv('a,"b,c","say ""hi""","x\ny"\r\n1,2,3,4')).toEqual([
      ['a', 'b,c', 'say "hi"', 'x\ny'],
      ['1', '2', '3', '4'],
    ]);
  });
  it('ignores blank lines and a BOM', () => {
    expect(parseCsv('﻿a,b\n\n1,2\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });
  it('reads yes-like values', () => {
    expect(['Yes', 'y', 'TRUE', '1'].every(isYes)).toBe(true);
    expect(['no', '', 'maybe', undefined].some(isYes)).toBe(false);
  });
});

describe('importMembers', () => {
  it('keeps consented fields and drops the rest with a warning', () => {
    const r = importMembers(
      `${HEADER}\np1,Asha Rao,Ash,Pod A,Hi there,Chai,Best Chai,p1.jpg,yes,no,yes\np2,Ravi K,,Pod B,Secret line,Mem,Award,r.jpg,no,yes,no`,
    );
    expect(r.errors).toEqual([]);
    const [a, b] = r.members;
    expect(a).toMatchObject({ id: 'p1', oneLiner: 'Hi there', award: 'Best Chai' });
    expect(a!.photo).toBeUndefined();
    expect(b!.oneLiner).toBeUndefined();
    expect(b!.favouriteMemory).toBeUndefined();
    expect(b!.photo).toBe('r.jpg');
    expect(b!.consent).toEqual({ name: false, photo: true, quote: false });
    expect(r.warnings.join('\n')).toMatch(/p1: dropped photo/);
    expect(r.warnings.join('\n')).toMatch(/p2: dropped oneLiner/);
    expect(r.warnings.join('\n')).toMatch(/p2: name hidden/);
  });
  it('reports missing columns, duplicate and incomplete rows', () => {
    expect(importMembers('id,name\n1,A').errors[0]).toMatch(/desk/);
    const r = importMembers(
      `${HEADER}\np1,A,,Pod A,,,,,yes,yes,yes\np1,B,,Pod A,,,,,yes,yes,yes\n,C,,Pod A,,,,,,,\np3,,,Pod A,,,,,,,\np4,D,,,,,,,,,`,
    );
    expect(r.errors).toHaveLength(4);
    expect(r.members).toHaveLength(1);
  });
  it('shortens over-long text and says so', () => {
    const r = importMembers(`${HEADER}\np1,A,,Pod A,${'x'.repeat(300)},,,,yes,no,yes`);
    expect(r.members[0]!.oneLiner).toHaveLength(140);
    expect(r.warnings.join()).toMatch(/oneLiner shortened/);
  });
  it('needs at least one member', () => {
    expect(importMembers(HEADER).errors).toHaveLength(1);
  });
});

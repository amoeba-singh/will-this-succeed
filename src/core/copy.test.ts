import { describe, expect, it, vi } from 'vitest';
import { createCopy, scopesFromModules } from './copy';

const data = {
  journey: {
    welcome: 'Aaja {name}, train pakadte hain',
    captions: ['one', 'two', 'three'],
    nested: { deep: 'gehra' },
  },
};

describe('copy', () => {
  it('resolves dotted paths and interpolates variables', () => {
    const copy = createCopy(data);
    expect(copy.t('journey.welcome', { name: 'Rahul' })).toBe('Aaja Rahul, train pakadte hain');
    expect(copy.t('journey.nested.deep')).toBe('gehra');
  });

  it('keeps unknown placeholders untouched', () => {
    const copy = createCopy(data);
    expect(copy.t('journey.welcome')).toBe('Aaja {name}, train pakadte hain');
  });

  it('picks a variant using the supplied random function', () => {
    expect(createCopy(data, { random: () => 0 }).t('journey.captions')).toBe('one');
    expect(createCopy(data, { random: () => 0.99 }).t('journey.captions')).toBe('three');
  });

  it('lists all variants and reports presence', () => {
    const copy = createCopy(data);
    expect(copy.all('journey.captions')).toEqual(['one', 'two', 'three']);
    expect(copy.all('journey.welcome')).toHaveLength(1);
    expect(copy.has('journey.captions')).toBe(true);
    expect(copy.has('journey.nested')).toBe(false); // not a leaf
    expect(copy.has('nope.x')).toBe(false);
  });

  it('returns a visible marker for missing keys and warns only once per key', () => {
    const onMissing = vi.fn();
    const copy = createCopy(data, { onMissing });
    expect(copy.t('journey.missing')).toBe('⟦journey.missing⟧');
    copy.t('journey.missing');
    expect(onMissing).toHaveBeenCalledTimes(1);
    expect(copy.all('other.gone')).toEqual([]);
    expect(onMissing).toHaveBeenCalledTimes(2);
  });

  it('indexes into arrays with numeric path parts', () => {
    const c = createCopy({
      s: {
        rules: ['one', 'two'],
        events: [
          { when: 'then', text: 'a' },
          { when: 'later', text: 'b' },
        ],
      },
    });
    expect(c.t('s.rules.1')).toBe('two');
    expect(c.t('s.events.1.when')).toBe('later');
    expect(c.has('s.events.5.when')).toBe(false);
    expect(c.has('s.rules.x')).toBe(false);
  });
  it('derives scopes from glob paths', () => {
    expect(
      scopesFromModules({ '../data/copy/ui.json': { a: 'b' }, '../data/copy/journey.json': {} }),
    ).toEqual({ ui: { a: 'b' }, journey: {} });
  });
});

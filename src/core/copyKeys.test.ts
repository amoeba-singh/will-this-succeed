import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { copy } from './copy';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) ? [p] : [];
  });
}

describe('copy keys used in source', () => {
  it('every literal t("scope.key") exists', () => {
    const missing: string[] = [];
    for (const file of files('src')) {
      const src = readFileSync(file, 'utf8');
      for (const m of src.matchAll(/\bt\(\s*'([a-z][\w-]*(?:\.[\w-]+)+)'/g)) {
        const key = m[1]!;
        if (!copy.has(key) && !copy.all(key).length) missing.push(`${file}: ${key}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

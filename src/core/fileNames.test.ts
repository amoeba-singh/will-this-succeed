import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Windows and macOS ignore case: Pantry.tsx and pantry.ts would be the same module there. */
function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

describe('file names', () => {
  it('no two code files share a name apart from case', () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const file of walk('src').filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f))) {
      const key = file.replace(/\.(ts|tsx|js|jsx|mjs)$/, '').toLowerCase();
      const other = seen.get(key);
      if (other) clashes.push(`${other} vs ${file}`);
      else seen.set(key, file);
    }
    expect(clashes).toEqual([]);
  });
});

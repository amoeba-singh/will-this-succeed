/**
 * Brand leak check. Fails if any denylisted word appears in tracked source, copy, data or docs.
 *
 * The denylist is LOCAL ONLY: scripts/brand-denylist.txt is gitignored. Put one word or phrase per
 * line (case-insensitive). Lines starting with # are comments. With no denylist the check passes
 * with a notice, so CI stays green on a public repo while you still run it locally.
 *
 * Usage: npm run check:brand
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

export interface Hit {
  file: string;
  line: number;
  term: string;
}

const SCAN_DIRS = ['src', 'scripts', 'docs', 'public', '.github'];
const SCAN_FILES = ['index.html', 'README.md', 'PROGRESS.md', 'package.json', 'vercel.json'];
const TEXT_EXT = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.mjs',
  '.json',
  '.css',
  '.html',
  '.md',
  '.txt',
  '.yml',
  '.yaml',
  '.svg',
]);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);
const SKIP_FILES = new Set(['brand-denylist.txt', 'brand-denylist.example.txt']);

export function parseDenylist(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

export function findHits(file: string, content: string, terms: string[]): Hit[] {
  const hits: Hit[] = [];
  const lines = content.split(/\r?\n/);
  const lowered = terms.map((t) => t.toLowerCase());
  lines.forEach((text, i) => {
    const lower = text.toLowerCase();
    lowered.forEach((term, k) => {
      if (lower.includes(term)) hits.push({ file, line: i + 1, term: terms[k] ?? term });
    });
  });
  return hits;
}

function walk(dir: string, out: string[]): void {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name) || SKIP_FILES.has(name)) continue;
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, out);
    else if (TEXT_EXT.has(extname(name).toLowerCase())) out.push(full);
  }
}

export function scan(root: string, terms: string[]): Hit[] {
  const files: string[] = [];
  for (const d of SCAN_DIRS) walk(join(root, d), files);
  for (const f of SCAN_FILES) {
    const full = join(root, f);
    if (existsSync(full)) files.push(full);
  }
  return files.flatMap((f) => findHits(relative(root, f), readFileSync(f, 'utf8'), terms));
}

function main(): void {
  const root = resolve(process.cwd());
  const listPath = join(root, 'scripts', 'brand-denylist.txt');
  if (!existsSync(listPath)) {
    console.log(
      'check:brand: no scripts/brand-denylist.txt found (it is local-only). Skipping.\n' +
        'Create it with one real brand word per line to enable this check.',
    );
    return;
  }
  const terms = parseDenylist(readFileSync(listPath, 'utf8'));
  if (terms.length === 0) {
    console.log('check:brand: denylist is empty. Nothing to check.');
    return;
  }
  const hits = scan(root, terms);
  if (hits.length === 0) {
    console.log(`check:brand: clean (${terms.length} term(s) checked).`);
    return;
  }
  console.error(`check:brand: ${hits.length} brand leak(s) found:`);
  for (const h of hits) console.error(`  ${h.file}:${h.line}  contains "${h.term}"`);
  process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  main();
}

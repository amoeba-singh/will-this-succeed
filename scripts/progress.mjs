#!/usr/bin/env node
// Prints a progress dashboard computed from PROGRESS.md.
// Usage: node scripts/progress.mjs [path/to/PROGRESS.md]
// No dependencies. Read-only: it never edits PROGRESS.md.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(process.argv[2] ?? 'PROGRESS.md');
const text = readFileSync(file, 'utf8');

// Matches: - [ ] **A-01** Title   |   - [~] **A-04a** ...   |   - [x] **H-01** ...
const LINE = /^- \[( |~|x)\] \*\*([0-9A-Z]+-\d+[a-z]?)\*\*\s*(.*)$/;

const tasks = [];
for (const raw of text.split(/\r?\n/)) {
  const m = raw.match(LINE);
  if (!m) continue;
  const [, mark, id, title] = m;
  tasks.push({
    id,
    title: title.trim(),
    state: mark === 'x' ? 'done' : mark === '~' ? 'doing' : 'todo',
    blocked: /BLOCKED:/i.test(title),
  });
}

const streamOf = (id) => id.split('-')[0];
const STREAM_NAMES = {
  0: 'Phase 0 (Foundation)',
  A: 'A  Engine and World',
  B: 'B  Journey and Avatar',
  C: 'C  Floors and Activities',
  D: 'D  UI, Hall of Fame, Content',
  X: 'X  Cross-cutting',
  H: 'H  Human-only checks',
};

// Sub-tasks (A-04a) roll up into their parent; the parent line is what counts.
const parents = tasks.filter((t) => !/[a-z]$/.test(t.id));
const subsOf = (id) => tasks.filter((t) => t.id.startsWith(id) && /[a-z]$/.test(t.id));

// One slice per task. Keep in sync with PROJECT_HANDOFF.md section 10.
const range = (prefix, from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => `${prefix}-${String(from + i).padStart(2, '0')}`);
const SLICES = {
  'Slice 0  Foundation': range('0', 1, 7),
  'Slice 1  Station -> avatar -> arrival': [...range('B', 1, 9), 'A-01', 'A-02', 'D-01', 'D-02'],
  'Slice 2  District and tower exterior': [
    ...range('A', 3, 9),
    'A-11',
    'A-12',
    'A-14',
    'D-03',
    'D-05',
  ],
  'Slice 3  Lobby, lift, Trading Floor, Quiz': [
    'A-10',
    ...range('C', 1, 5),
    ...range('C', 9, 11),
    'D-04',
  ],
  'Slice 4  Remaining floors': [...range('C', 6, 8), 'C-12', 'C-13', 'A-13', 'B-10', 'B-11'],
  'Slice 5  Hall of Fame': [...range('D', 7, 12)],
  'Slice 6  Polish, photos, mobile, launch': ['D-06', ...range('D', 13, 16), ...range('X', 1, 6)],
};

const effective = (t) => {
  const subs = subsOf(t.id);
  if (subs.length && subs.every((s) => s.state === 'done') && t.state !== 'done') return 'doing';
  return t.state;
};

const pct = (d, n) => (n === 0 ? '  -  ' : `${String(Math.round((d / n) * 100)).padStart(3)}% `);
const bar = (d, n, w = 20) => {
  const f = n === 0 ? 0 : Math.round((d / n) * w);
  return '[' + '#'.repeat(f) + '.'.repeat(w - f) + ']';
};

function summarise(list) {
  const done = list.filter((t) => effective(t) === 'done').length;
  const doing = list.filter((t) => effective(t) === 'doing').length;
  return { done, doing, total: list.length };
}

console.log(`\nProgress from ${file}\n`);

console.log('BY WORKSTREAM');
for (const key of Object.keys(STREAM_NAMES)) {
  const list = parents.filter((t) => streamOf(t.id) === key);
  if (!list.length) continue;
  const s = summarise(list);
  console.log(
    `  ${STREAM_NAMES[key].padEnd(32)} ${bar(s.done, s.total)} ${pct(s.done, s.total)}` +
      `${String(s.done).padStart(2)}/${String(s.total).padEnd(2)} done, ${s.doing} in progress`,
  );
}

console.log('\nBY SLICE');
const byId = new Map(parents.map((t) => [t.id, t]));
const sliced = new Set();
for (const [name, ids] of Object.entries(SLICES)) {
  const list = ids.map((id) => byId.get(id)).filter(Boolean);
  ids.forEach((id) => sliced.add(id));
  const s = summarise(list);
  console.log(
    `  ${name.padEnd(46)} ${bar(s.done, s.total, 14)} ${pct(s.done, s.total)}${s.done}/${s.total}`,
  );
}

const all = parents.filter((t) => streamOf(t.id) !== 'H');
const overall = summarise(all);
console.log(
  `\nOVERALL (excluding human checks): ${overall.done}/${overall.total} done (${Math.round((overall.done / overall.total) * 100) || 0}%)`,
);

const doing = parents.filter((t) => effective(t) === 'doing');
if (doing.length) {
  console.log('\nIN PROGRESS');
  doing.forEach((t) => console.log(`  ${t.id}  ${t.title}`));
}

const blocked = parents.filter((t) => t.blocked && effective(t) !== 'done');
if (blocked.length) {
  console.log('\nBLOCKED');
  blocked.forEach((t) => console.log(`  ${t.id}  ${t.title}`));
}

// Housekeeping warnings so the tracker stays trustworthy.
const warnings = [];
const seen = new Set();
for (const t of tasks) {
  if (seen.has(t.id)) warnings.push(`Duplicate task id: ${t.id}`);
  seen.add(t.id);
}
for (const t of parents) {
  const k = streamOf(t.id);
  if (k !== 'H' && !sliced.has(t.id))
    warnings.push(`Task not in any slice (add it to SLICES): ${t.id}`);
}
for (const ids of Object.values(SLICES)) {
  for (const id of ids) if (!byId.has(id)) warnings.push(`Slice references missing task: ${id}`);
}
if (warnings.length) {
  console.log('\nWARNINGS');
  warnings.forEach((w) => console.log('  - ' + w));
}

const next = parents.filter((t) => effective(t) === 'todo' && !t.blocked && streamOf(t.id) !== 'H');
const byStream = {};
for (const t of next) byStream[streamOf(t.id)] ??= t;
console.log('\nNEXT UNCHECKED TASK PER STREAM (check Deps in handoff section 9 before starting)');
for (const [k, t] of Object.entries(byStream)) console.log(`  ${k}: ${t.id}  ${t.title}`);
console.log('');

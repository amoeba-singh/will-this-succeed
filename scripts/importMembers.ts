/**
 * Usage: npm run members:import -- path/to/members.csv
 * Validates the CSV, enforces consent, and writes src/data/members.json.
 * Nothing is written when there are errors. Warnings are printed for a human to read.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { importMembers } from '../src/core/memberImport';

const file = process.argv[2];
if (!file) {
  console.error('Give the path to the CSV: npm run members:import -- members.csv');
  process.exit(1);
}
const result = importMembers(readFileSync(file, 'utf8'));
for (const w of result.warnings) console.warn(`warning: ${w}`);
if (result.errors.length > 0) {
  for (const e of result.errors) console.error(`error: ${e}`);
  console.error('Nothing written.');
  process.exit(1);
}
writeFileSync('src/data/members.json', JSON.stringify(result.members, null, 2) + '\n');
console.log(`Wrote ${result.members.length} members to src/data/members.json`);

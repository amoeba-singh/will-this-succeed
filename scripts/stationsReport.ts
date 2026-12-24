/**
 * Writes docs/VERIFY_STATIONS.md: a per-line checklist for the human who verifies stations.json
 * against official timetables (task H-01). Usage: npm run stations:report
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

interface Row {
  id: string;
  name: string;
  line: string;
  order: number;
  rideMinutesToGoregaon: number;
  interchange?: string;
  verified: boolean;
}

const root = resolve(process.cwd());
const rows = JSON.parse(readFileSync(resolve(root, 'src/data/stations.json'), 'utf8')) as Row[];
const lines = ['western', 'central', 'harbour', 'metro', 'other'];

const out: string[] = [
  '# Verify stations (task H-01)',
  '',
  '`src/data/stations.json` was written from general knowledge and is **unverified**. Ride times are rough',
  'estimates (about 2.4 minutes per stop plus about 6 minutes for each change of train). Please check each',
  'line below against the official timetable or route map, then in the JSON fix the name/order/minutes and',
  'set `"verified": true` for entries you confirmed. Finally remove the "nothing is marked verified yet"',
  'expectation in `src/scenes/stationPicker/stationData.test.ts`.',
  '',
  '**Not included yet (add after verifying):** Metro Line 3, Monorail, Trans-Harbour line, Central line',
  'beyond Badlapur, the Kasara and Karjat/Khopoli branches. People on those can pick "Other / by road".',
  '',
  `Generated from ${rows.length} stations. Verified so far: ${rows.filter((r) => r.verified).length}.`,
  '',
];

for (const line of lines) {
  const list = rows.filter((r) => r.line === line).sort((a, b) => a.order - b.order);
  out.push(`## ${line[0]!.toUpperCase()}${line.slice(1)} (${list.length})`, '');
  out.push('| ✓ | # | Station | Est. min to Goregaon | Change at |', '|---|---|---|---|---|');
  for (const r of list) {
    out.push(
      `| ${r.verified ? '✅' : '☐'} | ${r.order + 1} | ${r.name} | ${r.rideMinutesToGoregaon} | ${r.interchange ?? ''} |`,
    );
  }
  out.push('');
}

writeFileSync(resolve(root, 'docs/VERIFY_STATIONS.md'), out.join('\n'));
console.log(`docs/VERIFY_STATIONS.md written (${rows.length} stations).`);

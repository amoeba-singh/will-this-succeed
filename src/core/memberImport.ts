import type { BatchMember } from '@/contracts';

/**
 * Member pipeline (D-12): turn a CSV export (for example from a form) into src/data/members.json.
 * Consent is enforced here, before anything reaches the site: a field without its matching
 * consent is dropped, and the result says what was dropped so a human can check.
 *
 * Columns (header row required, any order): id, name, nickname, desk, rotation, oneLiner,
 * favouriteMemory, award, photo, consentName, consentPhoto, consentQuote.
 */
export interface ImportResult {
  members: BatchMember[];
  warnings: string[];
  errors: string[];
}

/** Minimal CSV parser: quoted fields, doubled quotes, commas and newlines inside quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < src.length; i++) {
    const c = src[i]!;
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((x) => x.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== '')) rows.push(row);
  return rows;
}

const YES = new Set(['yes', 'y', 'true', '1', 'ok', 'agree']);
export const isYes = (v: string | undefined): boolean => YES.has((v ?? '').trim().toLowerCase());

const REQUIRED = ['id', 'name', 'desk'] as const;
const MAX = { name: 40, nickname: 24, oneLiner: 140, favouriteMemory: 280, award: 60 } as const;

export function importMembers(csv: string): ImportResult {
  const result: ImportResult = { members: [], warnings: [], errors: [] };
  const rows = parseCsv(csv);
  if (rows.length < 2) {
    result.errors.push('The file needs a header row and at least one member.');
    return result;
  }
  const header = rows[0]!.map((h) => h.trim());
  for (const col of REQUIRED)
    if (!header.includes(col)) result.errors.push(`Missing required column: ${col}`);
  if (result.errors.length > 0) return result;

  const seen = new Set<string>();
  rows.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (key: string): string => (cells[header.indexOf(key)] ?? '').trim();
    const id = get('id');
    if (!id) return void result.errors.push(`Row ${line}: missing id`);
    if (seen.has(id)) return void result.errors.push(`Row ${line}: duplicate id "${id}"`);
    seen.add(id);
    if (!get('name')) return void result.errors.push(`Row ${line} (${id}): missing name`);
    if (!get('desk')) return void result.errors.push(`Row ${line} (${id}): missing desk`);

    const consent = {
      name: isYes(get('consentName')),
      photo: isYes(get('consentPhoto')),
      quote: isYes(get('consentQuote')),
    };
    const clip = (field: keyof typeof MAX): string | undefined => {
      const v = get(field);
      if (!v) return undefined;
      if (v.length > MAX[field])
        result.warnings.push(`${id}: ${field} shortened to ${MAX[field]} characters`);
      return v.slice(0, MAX[field]);
    };
    const member: BatchMember = {
      id,
      name: clip('name') ?? '',
      nickname: clip('nickname'),
      desk: get('desk'),
      rotation: get('rotation') || undefined,
      consent,
    };
    // Quote fields travel together under one consent flag.
    for (const field of ['oneLiner', 'favouriteMemory', 'award'] as const) {
      const v = clip(field);
      if (!v) continue;
      if (consent.quote) member[field] = v;
      else result.warnings.push(`${id}: dropped ${field} (no quote consent)`);
    }
    const photo = get('photo');
    if (photo) {
      if (consent.photo) member.photo = photo;
      else result.warnings.push(`${id}: dropped photo (no photo consent)`);
    }
    if (!consent.name) result.warnings.push(`${id}: name hidden, will show as Private`);
    result.members.push(member);
  });
  return result;
}

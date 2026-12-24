/**
 * Invite links look like  /?from=Rahul  and show "Rahul ne bulaya hai".
 * The name comes from the URL, so it is untrusted: keep only letters, numbers, spaces and a few
 * name punctuation marks, collapse spacing and cap the length. (React also escapes it on render.)
 */
export const MAX_INVITE_NAME = 24;

export function parseInvite(search: string): string | undefined {
  const raw = new URLSearchParams(search).get('from');
  if (!raw) return undefined;

  let name = raw
    .normalize('NFC')
    // \p{M} keeps combining marks: Devanagari vowel signs (ा ु ि) are marks, not letters
    .replace(/[^\p{L}\p{M}\p{N} .'-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_INVITE_NAME)
    .trim();

  if (!name) return undefined;

  // "rahul sharma" typed in lower case in a link becomes "Rahul Sharma". Mixed case is left alone.
  if (name === name.toLowerCase()) {
    name = name.replace(
      /(^|[ '.-])(\p{L})/gu,
      (_m, sep: string, ch: string) => sep + ch.toUpperCase(),
    );
  }
  return name;
}

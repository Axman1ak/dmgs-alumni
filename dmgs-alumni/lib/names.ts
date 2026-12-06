/** Name helpers shared by admin approvals and the automatic prefect check. */

/** Lowercase name words without accents, brackets or initials. */
export function words(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .split(/[^a-z]+/)
    .filter((w) => w.length > 1);
}

export type RegisterRow = { id: string; full_name: string; class_year: number | null };
export type Match = RegisterRow & { score: number };

/**
 * Likely register listings for a new member: surname match is the strongest
 * signal, then first name, then graduating year. Initials are ignored because
 * the register often abbreviates middle names.
 */
export function findMatches(fullName: string, year: number | null, rows: RegisterRow[]): Match[] {
  const w = words(fullName);
  if (w.length === 0) return [];
  const first = w[0];
  const last = w[w.length - 1];
  return rows
    .map((r) => {
      const rw = words(r.full_name);
      let score = 0;
      if (rw.includes(last)) score += 2;
      if (rw.includes(first)) score += 2;
      if (year && r.class_year === year) score += 1;
      return { ...r, score };
    })
    .filter((m) => m.score >= 3)
    .sort((a, b) => b.score - a.score || a.full_name.localeCompare(b.full_name))
    .slice(0, 5);
}

/** True when two words are equal or one letter apart (typos in long names). */
function close(a: string, b: string) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/**
 * Does the sign-up answer name one of these prefects? At least two words of a
 * prefect's name must appear (e.g. "Tola Shadare", or "Remi Idowu" for Remi
 * Idowu-Adewinmisi), so a common surname alone is not enough.
 */
export function namesPrefect(answer: string, prefects: string[]) {
  const said = words(answer);
  if (said.length < 2) return false;
  return prefects.some((p) => {
    const pw = Array.from(new Set(words(p)));
    const hits = pw.filter((w) => said.some((s) => close(s, w))).length;
    return hits >= Math.min(2, pw.length);
  });
}

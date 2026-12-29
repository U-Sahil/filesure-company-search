/** Words that describe the company type. They never decide a partial match on their own. */
export const SUFFIX_WORDS: ReadonlySet<string> = new Set(['private', 'limited', 'llp', 'and']);

const ABBREVIATIONS: Record<string, string> = { pvt: 'private', ltd: 'limited' };

/** Lower-case words with punctuation removed and "Pvt Ltd" spelled out. */
export function toWords(text: string): string[] {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((word) => ABBREVIATIONS[word] ?? word);
}

/** The name without its trailing "Private Limited", "Limited" or "LLP". */
export function withoutSuffix(words: readonly string[]): string[] {
  let end = words.length;
  if (words[end - 1] === 'limited' || words[end - 1] === 'llp') end -= 1;
  if (end < words.length && words[end - 1] === 'private') end -= 1;
  return words.slice(0, end);
}

export function compactNumber(text: string): string {
  return text.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Company names in this data contain no digits, so these shapes are registration numbers. */
export function looksLikeNumber(compact: string): boolean {
  if (/^[A-Z]?\d/.test(compact)) return true;
  // A mistyped first character should still be recognised.
  return compact.length >= 18 && compact.replace(/\D/g, '').length >= 10;
}

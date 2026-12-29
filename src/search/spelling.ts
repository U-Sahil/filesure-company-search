import { editDistance } from './editDistance';
import { SUFFIX_WORDS } from './normalise';

/** How one typed word may be matched against the words in company names. */
export interface QueryWord {
  typed: string;
  /** Dictionary words it was read as. Empty unless it was treated as a typo. */
  readAs: string[];
  distance: number;
  /** A company-type word such as "Limited", or the start of one. */
  isSuffix: boolean;
}

export function allowedEdits(word: string): number {
  if (word.length <= 3) return 0;
  return word.length <= 7 ? 1 : 2;
}

export function readWord(typed: string, vocabulary: readonly string[]): QueryWord {
  const startsOf = vocabulary.filter((word) => word.startsWith(typed));
  if (startsOf.length > 0) {
    // A real word, or the start of one, is never "corrected" into another.
    const isSuffix = typed.length >= 2 && startsOf.every((word) => SUFFIX_WORDS.has(word));
    return { typed, readAs: [], distance: 0, isSuffix: isSuffix || SUFFIX_WORDS.has(typed) };
  }

  let distance = allowedEdits(typed) + 1;
  let readAs: string[] = [];
  for (const word of vocabulary) {
    const d = editDistance(typed, word);
    if (d < distance) {
      distance = d;
      readAs = [word];
    } else if (d === distance && readAs.length > 0) {
      readAs.push(word); // Equally close words are all kept; none is silently chosen.
    }
  }

  if (readAs.length === 0) return { typed, readAs, distance: 0, isSuffix: false };
  return { typed, readAs, distance, isSuffix: readAs.every((word) => SUFFIX_WORDS.has(word)) };
}

/** Reads one typed word, splitting it if two known words were typed without a space. */
export function readWords(typed: string, vocabulary: readonly string[]): QueryWord[] {
  if (!vocabulary.some((word) => word.startsWith(typed))) {
    for (let at = 3; at <= typed.length - 3; at++) {
      const parts = [typed.slice(0, at), typed.slice(at)];
      if (parts.every((part) => vocabulary.includes(part))) {
        return parts.map((part) => ({
          typed,
          readAs: [part],
          distance: 1,
          isSuffix: SUFFIX_WORDS.has(part),
        }));
      }
    }
  }
  return [readWord(typed, vocabulary)];
}

export function wordMatches(query: QueryWord, nameWord: string): boolean {
  return query.readAs.length > 0 ? query.readAs.includes(nameWord) : nameWord.startsWith(query.typed);
}

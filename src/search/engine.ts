import type { Company } from '../types/company';
import { editDistance } from './editDistance';
import { compactNumber, looksLikeNumber, SUFFIX_WORDS, toWords, withoutSuffix } from './normalise';
import { readWords, wordMatches, type QueryWord } from './spelling';
import type { MatchType, SearchResponse, SearchResult } from './types';

export const MAX_QUERY_LENGTH = 100;

const LABELS: Record<MatchType, string> = {
  'exact-number': 'Exact number match',
  'exact-name': 'Exact name match',
  'exact-previous-name': 'Previous name match',
  'name-ignoring-suffix': 'Name match, ignoring company type',
  'previous-name-ignoring-suffix': 'Previous name match, ignoring company type',
  'partial-number': 'Partial number match',
  'partial-name': 'Partial name match',
  'partial-previous-name': 'Partial previous name match',
  spelling: 'Possible spelling match',
  'spelling-previous-name': 'Possible spelling match (previous name)',
  'number-suggestion': 'Did you mean this number?',
  'some-words': 'Some words matched',
};

/** Lower ranks come first. */
const RANK: Record<MatchType, number> = {
  'exact-number': 1,
  'exact-name': 2,
  'exact-previous-name': 3,
  'name-ignoring-suffix': 4,
  'previous-name-ignoring-suffix': 5,
  'partial-number': 6,
  'partial-name': 7,
  'partial-previous-name': 8,
  spelling: 9,
  'spelling-previous-name': 9,
  'number-suggestion': 10,
  'some-words': 11,
};

interface IndexedName {
  words: string[];
  full: string;
  core: string;
}

interface IndexedCompany {
  company: Company;
  name: IndexedName;
  oldName: IndexedName | null;
  sameNameCount: number;
}

interface Query {
  full: string;
  core: string;
  words: QueryWord[];
  /** Words a name must contain. */
  required: QueryWord[];
  suffixOnly: boolean;
}

interface NameMatch {
  matchType: MatchType;
  isPrevious: boolean;
  distance: number;
  /** After correction: 0 equals the full name, 1 equals it without the suffix, 2 neither. */
  closeness: number;
  extraWords: number;
}

const indexName = (text: string): IndexedName => {
  const words = toWords(text);
  return { words, full: words.join(' '), core: withoutSuffix(words).join(' ') };
};

const compareText = (a: string, b: string) => a.localeCompare(b, 'en-IN');

const byName = (a: IndexedCompany, b: IndexedCompany) =>
  compareText(a.company.name, b.company.name) ||
  compareText(a.company.companyNumber, b.company.companyNumber);

function findWord(queryWord: QueryWord, name: IndexedName, suffixOnly: boolean): boolean {
  return name.words.some(
    (word) => (suffixOnly || !SUFFIX_WORDS.has(word)) && wordMatches(queryWord, word),
  );
}

function matchName(query: Query, name: IndexedName, isPrevious: boolean): NameMatch | null {
  const found = (matchType: MatchType, distance = 0, closeness = 2): NameMatch => ({
    matchType,
    isPrevious,
    distance,
    closeness,
    extraWords: Math.max(0, name.words.length - query.words.length),
  });

  if (query.full === name.full) {
    return found(isPrevious ? 'exact-previous-name' : 'exact-name');
  }
  if (query.core !== '' && query.core === name.core) {
    return found(isPrevious ? 'previous-name-ignoring-suffix' : 'name-ignoring-suffix');
  }
  const partial: MatchType = isPrevious ? 'partial-previous-name' : 'partial-name';
  if (name.full.startsWith(query.full)) return found(partial);

  if (!query.required.every((word) => findWord(word, name, query.suffixOnly))) return null;

  const corrected = query.words.filter((word) => word.readAs.length > 0);
  if (corrected.length === 0) return found(partial);

  const fixed = query.words.map((word) => word.readAs[0] ?? word.typed);
  const closeness =
    fixed.join(' ') === name.full ? 0 : withoutSuffix(fixed).join(' ') === name.core ? 1 : 2;
  const distance = corrected.reduce((sum, word) => sum + word.distance, 0);
  return found(isPrevious ? 'spelling-previous-name' : 'spelling', distance, closeness);
}

const compareMatches = (a: NameMatch, b: NameMatch) =>
  RANK[a.matchType] - RANK[b.matchType] ||
  a.distance - b.distance ||
  a.closeness - b.closeness ||
  Number(a.isPrevious) - Number(b.isPrevious) ||
  a.extraWords - b.extraWords;

/** One entry per typed word. A split word is shown as the two words with a space. */
function describeCorrections(words: QueryWord[]): SearchResponse['corrections'] {
  const byTyped = new Map<string, string[]>();
  for (const { typed, readAs } of words) {
    if (readAs.length === 0) continue;
    const earlier = byTyped.get(typed);
    byTyped.set(typed, earlier ? [`${earlier[0]} ${readAs[0]}`] : readAs);
  }
  return [...byTyped].map(([typed, readAs]) => ({ typed, readAs }));
}

export function createSearchEngine(companies: readonly Company[]) {
  const nameCounts = new Map<string, number>();
  for (const { name } of companies) {
    const key = toWords(name).join(' ');
    nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1);
  }

  const index: IndexedCompany[] = companies.map((company) => {
    const name = indexName(company.name);
    return {
      company,
      name,
      oldName: company.oldName === null ? null : indexName(company.oldName),
      sameNameCount: nameCounts.get(name.full) ?? 1,
    };
  });
  index.sort(byName);

  const vocabulary = [
    ...new Set([
      ...SUFFIX_WORDS,
      ...index.flatMap((item) => [...item.name.words, ...(item.oldName?.words ?? [])]),
    ]),
  ].sort();

  const toResult = (
    item: IndexedCompany,
    matchType: MatchType | null,
    extra: Partial<SearchResult> = {},
  ): SearchResult => ({
    company: item.company,
    matchType,
    label: matchType === null ? '' : LABELS[matchType],
    previousNameAlsoMatched: false,
    sameNameCount: item.sameNameCount,
    missingWords: [],
    ...extra,
  });

  const response = (kind: SearchResponse['kind'], truncated = false): SearchResponse => ({
    kind,
    results: [],
    suggestions: [],
    partialMatches: [],
    corrections: [],
    truncated,
  });

  function searchNumber(compact: string, output: SearchResponse): void {
    const exact = index.find((item) => item.company.companyNumber === compact);
    if (exact) {
      output.results = [toResult(exact, 'exact-number')];
      return;
    }

    if (compact.length >= 3) {
      // Starting matches first; from five characters, also match inside the number.
      const starts = index.filter((item) => item.company.companyNumber.startsWith(compact));
      const inside =
        compact.length >= 5
          ? index.filter((item) => item.company.companyNumber.indexOf(compact) > 0)
          : [];
      output.results = [...starts, ...inside].map((item) => toResult(item, 'partial-number'));
    }

    if (output.results.length === 0 && compact.length >= 20 && compact.length <= 22) {
      output.suggestions = index
        .filter((item) => editDistance(compact, item.company.companyNumber) === 1)
        .map((item) => toResult(item, 'number-suggestion'));
    }
  }

  function searchNames(words: string[], output: SearchResponse): void {
    const queryWords = words.flatMap((word) => readWords(word, vocabulary));
    const meaningful = queryWords.filter((word) => !word.isSuffix);
    const query: Query = {
      full: words.join(' '),
      core: withoutSuffix(words).join(' '),
      words: queryWords,
      required: meaningful.length > 0 ? meaningful : queryWords,
      suffixOnly: meaningful.length === 0,
    };

    const matches = index.flatMap((item) => {
      const current = matchName(query, item.name, false);
      const previous = item.oldName ? matchName(query, item.oldName, true) : null;
      const found = [current, previous].filter((match) => match !== null).sort(compareMatches);
      const best = found[0];
      return best ? [{ item, best, previousAlso: !best.isPrevious && previous !== null }] : [];
    });

    // `index` is already in name order and sort is stable, so ties stay alphabetical.
    matches.sort((a, b) => compareMatches(a.best, b.best));
    output.results = matches.map(({ item, best, previousAlso }) =>
      toResult(item, best.matchType, { previousNameAlsoMatched: previousAlso }),
    );

    if (output.results.length === 0) searchSomeWords(query, output);

    const usedCorrections = [...output.results, ...output.partialMatches].some(
      (result) => result.matchType?.startsWith('spelling') || result.matchType === 'some-words',
    );
    if (usedCorrections) {
      output.corrections = describeCorrections(queryWords);
    }
  }

  /** For a query with an extra or unknown word: most words must still match. */
  function searchSomeWords(query: Query, output: SearchResponse): void {
    const matches = index.flatMap((item) => {
      const options = [item.name, item.oldName]
        .filter((name) => name !== null)
        .map((name) => query.required.filter((word) => !findWord(word, name, query.suffixOnly)));
      const missing = options.sort((a, b) => a.length - b.length)[0]!;
      const hits = query.required.length - missing.length;
      return hits >= 2 && hits > missing.length ? [{ item, missing }] : [];
    });

    matches.sort((a, b) => a.missing.length - b.missing.length);
    output.partialMatches = matches.map(({ item, missing }) =>
      toResult(item, 'some-words', { missingWords: missing.map((word) => word.typed) }),
    );
  }

  return {
    search(rawQuery: string): SearchResponse {
      const trimmed = rawQuery.trim();
      const truncated = trimmed.length > MAX_QUERY_LENGTH;
      const text = trimmed.slice(0, MAX_QUERY_LENGTH);

      if (text === '') {
        const output = response('browse');
        output.results = index.map((item) => toResult(item, null));
        return output;
      }

      const words = toWords(text);
      if (words.length === 0) return response('unsearchable', truncated);

      const output = response('results', truncated);
      const compact = compactNumber(text);
      if (looksLikeNumber(compact)) searchNumber(compact, output);
      else searchNames(words, output);
      return output;
    },
  };
}

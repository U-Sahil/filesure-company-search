import type { Company } from '../types/company';

export type MatchType =
  | 'exact-number'
  | 'exact-name'
  | 'exact-previous-name'
  | 'name-ignoring-suffix'
  | 'previous-name-ignoring-suffix'
  | 'partial-number'
  | 'partial-name'
  | 'partial-previous-name'
  | 'spelling'
  | 'spelling-previous-name'
  | 'number-suggestion'
  | 'some-words';

export interface SearchResult {
  company: Company;
  /** `null` when browsing with an empty query. */
  matchType: MatchType | null;
  /** Why the company appeared, ready to show to a user. Empty when browsing. */
  label: string;
  /** The old name also matched, although the current name ranked it. */
  previousNameAlsoMatched: boolean;
  /** How many companies (including this one) share this current name. */
  sameNameCount: number;
  /** Typed words that were not found. Only filled for `some-words`. */
  missingWords: string[];
}

export interface SearchResponse {
  /** `browse`: empty query. `unsearchable`: only symbols were typed. */
  kind: 'browse' | 'results' | 'unsearchable';
  results: SearchResult[];
  /** Near-miss registration numbers. Never mixed into `results`. */
  suggestions: SearchResult[];
  /** Offered only when `results` is empty. */
  partialMatches: SearchResult[];
  corrections: { typed: string; readAs: string[] }[];
  /** The query was longer than the limit and was cut. */
  truncated: boolean;
}

import type { Company } from '../types/company';
import type { SearchResponse, SearchResult } from './types';

/** An empty string means "all". */
export interface Filters {
  state: string;
  status: string;
}

export const NO_FILTERS: Filters = { state: '', status: '' };

/** The choices come from the data, so nothing is hard-coded. */
export function getFilterOptions(companies: readonly Company[]) {
  const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'en-IN'));
  return {
    states: unique(companies.map((c) => c.state)),
    statuses: unique(companies.map((c) => c.status)),
  };
}

/**
 * Narrows a search response without re-ranking it: `filter` keeps the engine's
 * order and returns new arrays. `hidden` is how many matches the filters removed.
 */
export function filterResponse(response: SearchResponse, { state, status }: Filters) {
  const keep = ({ company }: SearchResult) =>
    (state === '' || company.state === state) && (status === '' || company.status === status);

  const filtered: SearchResponse = {
    ...response,
    results: response.results.filter(keep),
    suggestions: response.suggestions.filter(keep),
    partialMatches: response.partialMatches.filter(keep),
  };

  const total = (r: SearchResponse) =>
    r.results.length + r.suggestions.length + r.partialMatches.length;

  return { response: filtered, hidden: total(response) - total(filtered) };
}

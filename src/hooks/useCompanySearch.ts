import { useDeferredValue, useMemo, useState } from 'react';
import { createSearchEngine } from '../search/engine';
import { filterResponse, getFilterOptions, NO_FILTERS, type Filters } from '../search/filters';
import type { Company } from '../types/company';
import { paginate } from '../utils/paginate';

/**
 * The only place where React talks to the search logic.
 * Order of work: search, then filter, then paginate.
 */
export function useCompanySearch(companies: readonly Company[]) {
  const [query, setQueryValue] = useState('');
  const [filters, setFiltersValue] = useState<Filters>(NO_FILTERS);
  const [page, setPage] = useState(1);
  // Typing stays responsive while the result list catches up.
  const deferredQuery = useDeferredValue(query);

  const engine = useMemo(() => createSearchEngine(companies), [companies]);
  const options = useMemo(() => getFilterOptions(companies), [companies]);
  const searched = useMemo(() => engine.search(deferredQuery), [engine, deferredQuery]);
  const { response, hidden } = useMemo(() => filterResponse(searched, filters), [searched, filters]);

  // The engine fills only one of these three lists for any query.
  const matches = [response.results, response.suggestions, response.partialMatches].find(
    (list) => list.length > 0,
  );
  const paged = paginate(matches ?? [], page);

  // A new query or filter always starts from the first page.
  const setQuery = (value: string) => {
    setQueryValue(value);
    setPage(1);
  };
  const setFilters = (value: Filters) => {
    setFiltersValue(value);
    setPage(1);
  };

  return {
    query,
    setQuery,
    searchedQuery: deferredQuery,
    filters,
    setFilters,
    options,
    response,
    hidden,
    paged,
    setPage,
  };
}

import { useEffect, useRef } from 'react';
import { useCompanySearch } from '../hooks/useCompanySearch';
import { NO_FILTERS } from '../search/filters';
import type { Company } from '../types/company';
import { EmptyState } from './EmptyState';
import { FilterBar } from './FilterBar';
import { Pagination } from './Pagination';
import { ResultList } from './ResultList';
import { ResultSummary } from './ResultSummary';
import { SearchBar } from './SearchBar';

export function SearchPage({ companies }: { companies: readonly Company[] }) {
  const search = useCompanySearch(companies);
  const { response, hidden, paged, filters, searchedQuery } = search;
  const top = useRef<HTMLDivElement>(null);
  const summary = useRef<HTMLDivElement>(null);

  const title =
    response.results.length > 0
      ? 'Search results'
      : response.suggestions.length > 0
        ? 'Similar company numbers'
        : 'Partial matches';

  // After scrolling down, any change to the list should start from its top.
  useEffect(() => {
    const element = top.current;
    if (element && element.getBoundingClientRect().top < 0) element.scrollIntoView?.();
  }, [searchedQuery, filters, paged.page]);

  const changePage = (page: number) => {
    search.setPage(page);
    // Move keyboard users to the start of the new page as well.
    summary.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <div ref={top} />
      <div className="search-band">
        <SearchBar value={search.query} onChange={search.setQuery} />
      </div>
      <FilterBar filters={filters} onChange={search.setFilters} {...search.options} />
      <div ref={summary} tabIndex={-1}>
        <ResultSummary response={response} hidden={paged.items.length > 0 ? hidden : 0} />
      </div>
      <ResultList title={title} results={paged.items} />
      <Pagination page={paged.page} pageCount={paged.pageCount} onChange={changePage} />
      {paged.items.length === 0 && (
        <EmptyState
          kind={response.kind}
          query={searchedQuery}
          hidden={hidden}
          onClearSearch={() => search.setQuery('')}
          onResetFilters={() => search.setFilters(NO_FILTERS)}
        />
      )}
    </>
  );
}

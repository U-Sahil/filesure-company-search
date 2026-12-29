import type { SearchResponse } from '../search/types';

interface Props {
  kind: SearchResponse['kind'];
  query: string;
  /** Matches that exist but are removed by the filters. */
  hidden: number;
  onClearSearch: () => void;
  onResetFilters: () => void;
}

export function EmptyState({ kind, query, hidden, onClearSearch, onResetFilters }: Props) {
  const shown = query.trim().length > 60 ? `${query.trim().slice(0, 60)}…` : query.trim();

  let title = `No companies found for “${shown}”`;
  let hint = 'Check the spelling, try fewer words, or search by the full company number.';

  if (kind === 'unsearchable') {
    title = 'Enter a name or number';
    hint = 'Symbols alone can’t be searched.';
  } else if (hidden > 0) {
    title = 'No companies match these filters';
    hint =
      kind === 'browse'
        ? 'Try another state or status.'
        : `${hidden} ${hidden === 1 ? 'match is' : 'matches are'} hidden by your filters.`;
  }

  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{hint}</p>
      <div className="empty__actions">
        {hidden > 0 && (
          <button type="button" className="button" onClick={onResetFilters}>
            Reset filters
          </button>
        )}
        {kind !== 'browse' && (
          <button type="button" className="button" onClick={onClearSearch}>
            Clear search
          </button>
        )}
      </div>
    </div>
  );
}

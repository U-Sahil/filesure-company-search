import type { SearchResponse } from '../search/types';
import { MAX_QUERY_LENGTH } from '../search/engine';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function countText({ kind, results, suggestions, partialMatches }: SearchResponse): string {
  if (kind === 'browse') return `${count(results.length, 'company', 'companies')}, A to Z`;
  if (results.length > 0) return count(results.length, 'result', 'results');
  if (suggestions.length > 0) {
    return `No exact match. ${count(suggestions.length, 'similar number', 'similar numbers')}`;
  }
  if (partialMatches.length > 0) {
    return `No full match. ${count(partialMatches.length, 'partial match', 'partial matches')}`;
  }
  return '0 results';
}

interface Props {
  response: SearchResponse;
  /** Matches removed by filters while others are still shown. */
  hidden: number;
}

export function ResultSummary({ response, hidden }: Props) {
  return (
    <div className="summary">
      {/* Screen readers announce this line when it changes. */}
      <p role="status" className="summary__count">
        {countText(response)}
      </p>
      {response.corrections.map(({ typed, readAs }) => (
        <p key={typed} className="summary__note">
          Read “{typed}” as <strong>{readAs.join(' or ')}</strong>
        </p>
      ))}
      {hidden > 0 && response.kind === 'results' && (
        <p className="summary__note">
          {hidden} more {hidden === 1 ? 'match is' : 'matches are'} excluded by your current filters
        </p>
      )}
      {response.truncated && (
        <p className="summary__note">
          Only the first {MAX_QUERY_LENGTH} characters were searched.
        </p>
      )}
    </div>
  );
}

import type { SearchResult } from '../search/types';
import { ResultRow } from './ResultRow';

export function ResultList({ title, results }: { title: string; results: SearchResult[] }) {
  if (results.length === 0) return null;

  return (
    <section className="results">
      <h2 className="visually-hidden">{title}</h2>
      {/* Visual column headings; each row also labels its own values. */}
      <div className="results__head" aria-hidden="true">
        <span>Company</span>
        <div className="results__head-facts">
          <span>Company number</span>
          <span>State</span>
          <span>Status</span>
          <span>Incorporated</span>
          <span>Paid-up capital</span>
        </div>
      </div>
      <ul className="results__list">
        {results.map((result) => (
          <ResultRow key={result.company.companyNumber} result={result} />
        ))}
      </ul>
    </section>
  );
}

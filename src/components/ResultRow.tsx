import { memo, type ReactNode } from 'react';
import type { SearchResult } from '../search/types';
import { formatDate, formatRupees } from '../utils/format';
import { StatusBadge } from './StatusBadge';

function Field({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={`field ${className ?? ''}`}>
      <dt className="field__label">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

const isExact = (type: SearchResult['matchType']) => type?.startsWith('exact') ?? false;

// Memoised, so rows that stay on screen while typing are not re-rendered.
export const ResultRow = memo(function ResultRow({ result }: { result: SearchResult }) {
  const { company, matchType, label, sameNameCount, previousNameAlsoMatched, missingWords } = result;
  const oldNameMatched = previousNameAlsoMatched || (matchType?.includes('previous') ?? false);

  return (
    <li className="row">
      <div className="row__identity">
        <h3 className="row__name">{company.name}</h3>
        {company.oldName !== null && (
          <p className={oldNameMatched ? 'row__old row__old--matched' : 'row__old'}>
            Previously {company.oldName}
          </p>
        )}
        {(label !== '' || sameNameCount > 1) && (
          <p className="row__notes">
            {label !== '' && (
              <span className={isExact(matchType) ? 'reason reason--exact' : 'reason'}>{label}</span>
            )}
            {previousNameAlsoMatched && <span>Previous name also matched</span>}
            {missingWords.length > 0 && <span>Not found: {missingWords.join(', ')}</span>}
            {sameNameCount > 1 && (
              <span className="row__shared">{sameNameCount} companies share this name</span>
            )}
          </p>
        )}
      </div>
      <dl className="row__facts">
        <Field label="Company number" className="field--number">
          {company.companyNumber}
        </Field>
        <Field label="State">{company.state}</Field>
        <Field label="Status">
          <StatusBadge status={company.status} />
        </Field>
        <Field label="Incorporated">{formatDate(company.incorporated)}</Field>
        <Field label="Paid-up capital" className="field--capital">
          {formatRupees(company.paidUpCapitalInr)}
        </Field>
      </dl>
    </li>
  );
});

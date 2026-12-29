import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pageCount, onChange }: Props) {
  if (pageCount <= 1) return null;

  const isFirst = page === 1;
  const isLast = page === pageCount;

  // `aria-disabled` rather than `disabled`, so keyboard focus is not thrown away.
  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="button"
        aria-disabled={isFirst}
        onClick={() => !isFirst && onChange(page - 1)}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Previous
      </button>
      <p aria-live="polite">
        Page {page} of {pageCount}
      </p>
      <button
        type="button"
        className="button"
        aria-disabled={isLast}
        onClick={() => !isLast && onChange(page + 1)}
      >
        Next
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}

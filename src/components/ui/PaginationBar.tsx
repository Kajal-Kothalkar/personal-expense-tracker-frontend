import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Strip outer chrome when nested inside ListTableFooter. */
  embedded?: boolean;
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
  embedded = false,
}: PaginationBarProps) {
  return (
    <div className={`pagination-bar${embedded ? ' pagination-bar--embedded' : ''}`}>
      <Button
        type="button"
        variant="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={18} />
        Previous
      </Button>
      <div className="pagination-bar__pages">
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
          .map((p, idx, arr) => {
            const prev = arr[idx - 1];
            const showEllipsis = prev !== undefined && p - prev > 1;
            return (
              <span key={p} className="pagination-bar__page-group">
                {showEllipsis && <span className="pagination-ellipsis">…</span>}
                <button
                  type="button"
                  className={`pagination-page ${p === page ? 'active' : ''}`}
                  onClick={() => onPageChange(p)}
                  aria-current={p === page ? 'page' : undefined}
                >
                  {p}
                </button>
              </span>
            );
          })}
      </div>
      <Button
        type="button"
        variant="secondary"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight size={18} />
      </Button>
    </div>
  );
}
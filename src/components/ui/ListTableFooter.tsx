import type { ReactNode } from 'react';
import { formatListSummary } from '../../utils/listTable';
import { PaginationBar } from './PaginationBar';

interface ListTableFooterProps {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  countLabel?: string;
  /** Optional secondary line (e.g. filtered monetary total). */
  supplemental?: ReactNode;
}

export function ListTableFooter({
  page,
  pageSize,
  totalItems,
  totalPages,
  onPageChange,
  countLabel = 'records',
  supplemental,
}: ListTableFooterProps) {
  const summary = formatListSummary(page, pageSize, totalItems, countLabel);
  const showPagination = totalPages > 1 && onPageChange;

  return (
    <div className="list-table-footer">
      <div className="list-table-footer__meta">
        <p className="list-table-footer__summary">{summary}</p>
        {supplemental && <div className="list-table-footer__supplemental">{supplemental}</div>}
      </div>
      {showPagination && (
        <PaginationBar
          embedded
          page={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
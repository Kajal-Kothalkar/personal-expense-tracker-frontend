export const DEFAULT_LIST_PAGE_SIZE = 14;

export function getListPageSlice<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function getListPageCount(totalItems: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

/** Inclusive 1-based range for "Showing X–Y of Z" copy. */
export function getListRecordRange(
  page: number,
  pageSize: number,
  totalItems: number,
): { from: number; to: number } {
  if (totalItems <= 0) return { from: 0, to: 0 };
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);
  return { from, to };
}

export function formatListSummary(
  page: number,
  pageSize: number,
  totalItems: number,
  countLabel = 'records',
): string {
  if (totalItems <= 0) return `0 ${countLabel}`;
  const { from, to } = getListRecordRange(page, pageSize, totalItems);
  if (from === to) {
    return `Showing ${from} of ${totalItems} ${countLabel}`;
  }
  return `Showing ${from}–${to} of ${totalItems} ${countLabel}`;
}
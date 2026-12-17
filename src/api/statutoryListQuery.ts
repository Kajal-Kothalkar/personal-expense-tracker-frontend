export interface StatutoryListFilters {
  type: 'PF' | 'ESI';
  month?: string;
  monthFrom?: string;
  monthTo?: string;
  search?: string;
  page: number;
  limit: number;
}

function lastDayOfMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const day = new Date(y, m, 0).getDate();
  return `${ym}-${String(day).padStart(2, '0')}`;
}

/** Maps UI filters to GET /statutory-records query (see GetStatutoryRecordsQueryDto). */
export function buildStatutoryListQuery(
  filters: StatutoryListFilters,
): Record<string, string | number | undefined> {
  const params: Record<string, string | number | undefined> = {
    type: filters.type,
  };

  if (filters.month && filters.month !== 'all') {
    params.month = filters.month;
  }

  if (filters.monthFrom) {
    params.startDate = `${filters.monthFrom}-01`;
  }

  if (filters.monthTo) {
    params.endDate = lastDayOfMonth(filters.monthTo);
  }

  return params;
}
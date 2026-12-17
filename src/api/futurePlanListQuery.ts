export interface FuturePlanListFilters {
  page: number;
  limit: number;
  search?: string;
  /** When backend supports filtering archived plans */
  includeArchived?: boolean;
}

export function buildFuturePlanListQuery(
  filters: FuturePlanListFilters,
): Record<string, string | number | undefined> {
  const params: Record<string, string | number | undefined> = {
    page: filters.page,
    limit: filters.limit,
  };

  const search = filters.search?.trim();
  if (search) params.search = search;

  if (filters.includeArchived) params.includeArchived = 'true';

  return params;
}

export interface PlanTransactionListFilters {
  planId: string;
  page: number;
  limit: number;
}

export function buildPlanTransactionListQuery(
  filters: PlanTransactionListFilters,
): Record<string, string | number | undefined> {
  return {
    page: filters.page,
    limit: filters.limit,
  };
}
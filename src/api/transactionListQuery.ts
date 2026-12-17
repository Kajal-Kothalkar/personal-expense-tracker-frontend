import type { Account, TransactionType } from '../types';
import { UI_TYPE_TO_API } from './mappers';

export interface TransactionListFilters {
  search?: string;
  month?: string;
  type?: TransactionType | 'all';
  accountKind?: Account['kind'] | 'all';
  startDate?: string;
  endDate?: string;
  page: number;
  limit: number;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
}

export function buildTransactionListQuery(
  filters: TransactionListFilters,
  accounts: Account[],
): Record<string, string | number | undefined> {
  const params: Record<string, string | number | undefined> = {
    page: filters.page,
    limit: filters.limit,
    sortOrder: filters.sortOrder ?? 'desc',
    sortBy: filters.sortBy ?? 'transaction_date',
  };

  const search = filters.search?.trim();
  if (search) params.search = search;

  if (filters.month && filters.month !== 'all') params.month = filters.month;

  if (filters.type && filters.type !== 'all') {
    const apiType = UI_TYPE_TO_API[filters.type as keyof typeof UI_TYPE_TO_API];
    if (apiType) params.type = apiType;
  }

  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;

  if (filters.accountKind && filters.accountKind !== 'all') {
    const account = accounts.find((a) => a.kind === filters.accountKind);
    if (account) params.accountId = account.id;
  }

  return params;
}
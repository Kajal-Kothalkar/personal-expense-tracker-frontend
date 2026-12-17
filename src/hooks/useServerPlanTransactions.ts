import { useCallback, useEffect, useRef, useState } from 'react';
import { futurePlansApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/errors';
import {
  buildPlanTransactionListQuery,
  type PlanTransactionListFilters,
} from '../api/futurePlanListQuery';
import { mapTransaction } from '../api/mappers';
import { emptyPagination, normalizePaginatedList } from '../api/pagination';
import type { Account, Transaction } from '../types';
import type { ListPagination } from '../types/pagination';

export function useServerPlanTransactions(
  accounts: Account[],
  filters: PlanTransactionListFilters | null,
) {
  const [items, setItems] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<ListPagination>(() =>
    emptyPagination(1, filters?.limit ?? 10),
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const load = useCallback(async () => {
    if (!filters?.planId) {
      setItems([]);
      setPagination(emptyPagination(1, filters?.limit ?? 10));
      setLoading(false);
      setError(null);
      return;
    }

    const fetchId = ++fetchIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const params = buildPlanTransactionListQuery(filters);
      const raw = await futurePlansApi.listTransactions(filters.planId, params);
      if (fetchId !== fetchIdRef.current) return;

      const isLegacyArray = Array.isArray(raw);
      const normalized = normalizePaginatedList(raw, filters.page, filters.limit);
      const mapped = normalized.data.map((row) => mapTransaction(row, accounts));

      if (isLegacyArray) {
        const sorted = [...mapped].sort((a, b) => b.date.localeCompare(a.date));
        const total = sorted.length;
        const start = (filters.page - 1) * filters.limit;
        setItems(sorted.slice(start, start + filters.limit));
        setPagination({
          total,
          page: filters.page,
          limit: filters.limit,
          totalPages: Math.max(1, Math.ceil(total / filters.limit)),
        });
      } else {
        setItems(mapped);
        setPagination(normalized.pagination);
      }
    } catch (err) {
      if (fetchId !== fetchIdRef.current) return;
      setItems([]);
      setPagination(emptyPagination(filters.page, filters.limit));
      setError(getApiErrorMessage(err));
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, [accounts, filters]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, pagination, loading, error, refetch: load };
}
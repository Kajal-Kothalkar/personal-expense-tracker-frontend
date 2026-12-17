import { useCallback, useEffect, useRef, useState } from 'react';
import { transactionsApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/errors';
import { mapTransaction } from '../api/mappers';
import {
  buildTransactionListQuery,
  type TransactionListFilters,
} from '../api/transactionListQuery';
import type { Account, Transaction } from '../types';
import type { ListPagination } from '../types/pagination';
import { emptyPagination } from '../api/pagination';

const SUMMARY_MAX_PAGES = 10;
const SUMMARY_PAGE_LIMIT = 100;

export interface TransactionListSummary {
  income: number;
  expense: number;
  matchingCount: number;
}

export function useServerTransactionList(
  accounts: Account[],
  filters: TransactionListFilters,
  options?: { fetchSummary?: boolean },
) {
  const [items, setItems] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<ListPagination>(() =>
    emptyPagination(filters.page, filters.limit),
  );
  const [summary, setSummary] = useState<TransactionListSummary>({
    income: 0,
    expense: 0,
    matchingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const load = useCallback(async () => {
    const fetchId = ++fetchIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const params = buildTransactionListQuery(filters, accounts);
      const res = await transactionsApi.list(params);
      if (fetchId !== fetchIdRef.current) return;

      const mapped = res.data.map((row) => mapTransaction(row, accounts));
      setItems(mapped);
      setPagination(res.pagination);
      setSummary((prev) => ({ ...prev, matchingCount: res.pagination.total }));

      if (options?.fetchSummary) {
        let income = 0;
        let expense = 0;
        for (let page = 1; page <= SUMMARY_MAX_PAGES; page++) {
          const pageRes = await transactionsApi.list({
            ...params,
            page,
            limit: SUMMARY_PAGE_LIMIT,
          });
          if (fetchId !== fetchIdRef.current) return;
          for (const row of pageRes.data) {
            const t = mapTransaction(row, accounts);
            if (t.type === 'salary' || t.type === 'other_income') income += t.amount;
            else if (t.type === 'expense') expense += t.amount;
          }
          if (page >= pageRes.pagination.totalPages) break;
        }
        setSummary({ income, expense, matchingCount: res.pagination.total });
      }
    } catch (err) {
      if (fetchId !== fetchIdRef.current) return;
      setItems([]);
      setPagination(emptyPagination(filters.page, filters.limit));
      setError(getApiErrorMessage(err));
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, [accounts, filters, options?.fetchSummary]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, pagination, summary, loading, error, refetch: load };
}
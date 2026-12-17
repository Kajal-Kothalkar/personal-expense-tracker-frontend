import { useCallback, useEffect, useRef, useState } from 'react';
import { statutoryApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/errors';
import { mapEsiRecord, mapPfRecord } from '../api/mappers';
import { emptyPagination, normalizePaginatedList } from '../api/pagination';
import {
  buildStatutoryListQuery,
  type StatutoryListFilters,
} from '../api/statutoryListQuery';
import type { EsiRecord, PfRecord } from '../types';
import type { ApiStatutoryRecord } from '../types/api';
import type { ListPagination } from '../types/pagination';

type StatutoryRecord = PfRecord | EsiRecord;

function mapRecord(type: 'PF' | 'ESI', row: ApiStatutoryRecord): StatutoryRecord {
  return type === 'PF' ? mapPfRecord(row) : mapEsiRecord(row);
}

export function useServerStatutoryList(filters: StatutoryListFilters) {
  const [items, setItems] = useState<StatutoryRecord[]>([]);
  const [pagination, setPagination] = useState<ListPagination>(() =>
    emptyPagination(filters.page, filters.limit),
  );
  const [filteredTotal, setFilteredTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const load = useCallback(async () => {
    const fetchId = ++fetchIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const params = buildStatutoryListQuery(filters);
      const raw = await statutoryApi.list(params);
      if (fetchId !== fetchIdRef.current) return;

      const isLegacyArray = Array.isArray(raw);
      const normalized = normalizePaginatedList(raw, filters.page, filters.limit);

      let rows = normalized.data.map((row) => mapRecord(filters.type, row));

      if (isLegacyArray) {
        const total = rows.length;
        const start = (filters.page - 1) * filters.limit;
        setFilteredTotal(rows.reduce((sum, r) => sum + r.amount, 0));
        setItems(rows.slice(start, start + filters.limit));
        setPagination({
          total,
          page: filters.page,
          limit: filters.limit,
          totalPages: Math.max(1, Math.ceil(total / filters.limit)),
        });
      } else {
        setItems(rows);
        setFilteredTotal(rows.reduce((sum, r) => sum + r.amount, 0));
        setPagination(normalized.pagination);
      }
    } catch (err) {
      if (fetchId !== fetchIdRef.current) return;
      setItems([]);
      setPagination(emptyPagination(filters.page, filters.limit));
      setFilteredTotal(0);
      setError(getApiErrorMessage(err));
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, pagination, filteredTotal, loading, error, refetch: load };
}
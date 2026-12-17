import { useCallback, useEffect, useRef, useState } from 'react';
import { futurePlansApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/errors';
import {
  buildFuturePlanListQuery,
  type FuturePlanListFilters,
} from '../api/futurePlanListQuery';
import { mapFuturePlan } from '../api/mappers';
import { emptyPagination, normalizePaginatedList } from '../api/pagination';
import type { FuturePlan } from '../types';
import type { ListPagination } from '../types/pagination';
import { getActiveFuturePlans } from '../utils/futurePlans';

export function useServerFuturePlanList(filters: FuturePlanListFilters) {
  const [items, setItems] = useState<FuturePlan[]>([]);
  const [activeItems, setActiveItems] = useState<FuturePlan[]>([]);
  const [pagination, setPagination] = useState<ListPagination>(() =>
    emptyPagination(filters.page, filters.limit),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchIdRef = useRef(0);

  const load = useCallback(async () => {
    const fetchId = ++fetchIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const params = buildFuturePlanListQuery(filters);
      const raw = await futurePlansApi.list(params);
      if (fetchId !== fetchIdRef.current) return;

      const isLegacyArray = Array.isArray(raw);
      const normalized = normalizePaginatedList(raw, filters.page, filters.limit);
      const mapped = normalized.data.map(mapFuturePlan);

      let pageItems = mapped;
      if (isLegacyArray) {
        const active = getActiveFuturePlans(mapped);
        const total = active.length;
        const start = (filters.page - 1) * filters.limit;
        pageItems = active.slice(start, start + filters.limit);
        setItems(pageItems);
        setActiveItems(pageItems);
        setPagination({
          total,
          page: filters.page,
          limit: filters.limit,
          totalPages: Math.max(1, Math.ceil(total / filters.limit)),
        });
      } else {
        const active = getActiveFuturePlans(mapped);
        setItems(mapped);
        setActiveItems(active);
        setPagination(normalized.pagination);
      }
    } catch (err) {
      if (fetchId !== fetchIdRef.current) return;
      setItems([]);
      setActiveItems([]);
      setPagination(emptyPagination(filters.page, filters.limit));
      setError(getApiErrorMessage(err));
    } finally {
      if (fetchId === fetchIdRef.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, activeItems, pagination, loading, error, refetch: load };
}
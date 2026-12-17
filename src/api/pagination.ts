import type { ListPagination, PaginatedResult } from '../types/pagination';

export function normalizePaginatedList<T>(
  response: T[] | PaginatedResult<T>,
  fallbackPage = 1,
  fallbackLimit = 10,
): PaginatedResult<T> {
  if (Array.isArray(response)) {
    const total = response.length;
    const limit = Math.max(fallbackLimit, total) || fallbackLimit;
    return {
      data: response,
      pagination: {
        total,
        page: fallbackPage,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }
  return response;
}

export function emptyPagination(page = 1, limit = 10): ListPagination {
  return { total: 0, page, limit, totalPages: 1 };
}
import { useCallback, useMemo, useState } from 'react';

export function usePagination({ totalItems = 0, pageSize = 6, initialPage = 1 } = {}) {
  const safePageSize = Math.max(1, Number(pageSize) || 6);
  const [page, setPageState] = useState(() => Math.max(1, Number(initialPage) || 1));

  const totalPages = useMemo(() => {
    const safeTotal = Math.max(0, Number(totalItems) || 0);
    return Math.max(1, Math.ceil(safeTotal / safePageSize));
  }, [totalItems, safePageSize]);

  const setPage = useCallback((next) => {
    setPageState((prev) => {
      const target = typeof next === 'function' ? next(prev) : Number(next);
      if (!Number.isFinite(target)) return prev;
      return Math.max(1, Math.floor(target));
    });
  }, []);

  const nextPage = useCallback(() => {
    setPageState((prev) => Math.min(totalPages, prev + 1));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPageState((prev) => Math.max(1, prev - 1));
  }, []);

  const resetPage = useCallback(() => {
    setPageState(1);
  }, []);

  const clampPage = useCallback(
    (nextTotalItems) => {
      const safeTotal = Math.max(0, Number(nextTotalItems) || 0);
      const maxPage = Math.max(1, Math.ceil(safeTotal / safePageSize));
      setPageState((prev) => (prev > maxPage ? maxPage : prev));
      return maxPage;
    },
    [safePageSize]
  );

  return {
    page,
    pageSize: safePageSize,
    totalPages,
    setPage,
    nextPage,
    prevPage,
    resetPage,
    clampPage,
  };
}

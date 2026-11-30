import { useState, useCallback, useMemo } from "react";

export const usePagination = ({
  initialPage = 1,
  initialLimit = 10,
  totalItems = 0,
} = {}) => {
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const totalPages = useMemo(() => {
    if (!totalItems || totalItems <= 0) return 1;
    return Math.ceil(totalItems / limit);
  }, [totalItems, limit]);

  const nextPage = useCallback(() => {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const goToPage = useCallback(
    (targetPage) => {
      const pageNumber = Math.max(1, Math.min(Number(targetPage) || 1, totalPages));
      setPage(pageNumber);
    },
    [totalPages]
  );

  const changeLimit = useCallback((newLimit) => {
    const parsed = Number(newLimit) || 10;
    setLimit(parsed);
    setPage(1);
  }, []);

  const reset = useCallback(() => {
    setPage(initialPage);
    setLimit(initialLimit);
  }, [initialPage, initialLimit]);

  return {
    page,
    limit,
    totalPages,
    totalItems,
    nextPage,
    prevPage,
    goToPage,
    changeLimit,
    reset,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

export default usePagination;

"use client";

import { useCallback, useMemo, useState } from "react";
import type { SortDirection } from "./table";

type Accessor<T> = (row: T) => string | number;

type UseTableSortOptions<T, K extends string> = {
  accessors: Record<K, Accessor<T>>;
  defaultKey?: NoInfer<K>;
  defaultDirection?: SortDirection;
};

export function useTableSort<T, K extends string>(
  rows: T[],
  options: UseTableSortOptions<T, K>,
) {
  const [sortKey, setSortKey] = useState<K | undefined>(options.defaultKey);
  const [direction, setDirection] = useState<SortDirection>(
    options.defaultDirection ?? "asc",
  );

  const toggle = useCallback(
    (key: K) => {
      if (sortKey === key) {
        setDirection((d) => (d === "asc" ? "desc" : "asc"));
      } else {
        setSortKey(key);
        setDirection("asc");
      }
    },
    [sortKey],
  );

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    const accessor = options.accessors[sortKey];
    const factor = direction === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = accessor(a);
      const bv = accessor(b);
      if (av < bv) return -1 * factor;
      if (av > bv) return 1 * factor;
      return 0;
    });
  }, [rows, sortKey, direction, options.accessors]);

  return { sortKey, direction, toggle, sortedRows };
}

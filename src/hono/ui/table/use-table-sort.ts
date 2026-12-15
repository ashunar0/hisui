import { computed, signal } from "hono/jsx/signal";
import { useOnce } from "../hono-jsx";
import type { SortDirection } from "./table";

type Accessor<T> = (row: T) => string | number;

type UseTableSortOptions<T, K extends string> = {
  accessors: Record<K, Accessor<T>>;
  defaultKey?: NoInfer<K>;
  defaultDirection?: SortDirection;
};

// 返すのは signal ではなく値。使う側は React 版と同じコードになり、並べ替えると呼んだ部品が描き直される
export function useTableSort<T, K extends string>(
  rows: T[],
  options: UseTableSortOptions<T, K>,
) {
  const sortKey = signal<K | undefined>(options.defaultKey);
  const direction = signal<SortDirection>(options.defaultDirection ?? "asc");

  const toggle = useOnce(() => (key: K) => {
    direction.value =
      sortKey.peek() === key && direction.peek() === "asc" ? "desc" : "asc";
    sortKey.value = key;
  });

  const sortedRows = computed(() => {
    const key = sortKey.value;
    if (!key) return rows;
    const accessor = options.accessors[key];
    const factor = direction.value === "asc" ? 1 : -1;
    return [...rows].sort((a, b) => {
      const av = accessor(a);
      const bv = accessor(b);
      if (av < bv) return -1 * factor;
      if (av > bv) return 1 * factor;
      return 0;
    });
  });

  return {
    sortKey: sortKey.value,
    direction: direction.value,
    toggle,
    sortedRows: sortedRows.value,
  };
}

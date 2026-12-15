"use client";

import {
  type HTMLAttributes,
  type TableHTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
  useCallback,
  useMemo,
  useState,
} from "react";
import "./table.css";

// 見た目は table.css が当てる。emphasis などは root に属性で出し、中の part は CSS の変数で受け取る
export type TableSize = "sm" | "md" | "lg";

type RootProps = TableHTMLAttributes<HTMLTableElement> & {
  /** outline は全体を枠で囲む */
  emphasis?: "outline";
  /** 1 行おきに塗る */
  striped?: boolean;
  size?: TableSize;
  stickyHeader?: boolean;
  /** false にすると、行の hover の色を消す */
  interactive?: boolean;
};

// 真偽の属性は、真なら空文字で付け、偽なら付けない
const flag = (value: boolean | undefined) => (value ? "" : undefined);

// 横にはみ出したときにスクロールする箱が root。props は中の <table> に渡す
function Root({
  emphasis,
  striped,
  size,
  stickyHeader,
  interactive = true,
  ...props
}: RootProps) {
  return (
    <div
      data-emphasis={emphasis}
      data-striped={flag(striped)}
      data-size={size}
      data-sticky-header={flag(stickyHeader)}
      data-static={flag(!interactive)}
      data-scope="table"
      data-part="root"
    >
      <table {...props} data-scope="table" data-part="table" />
    </div>
  );
}

function Header(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead {...props} data-scope="table" data-part="header" />;
}

function Body(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody {...props} data-scope="table" data-part="body" />;
}

function Footer(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tfoot {...props} data-scope="table" data-part="footer" />;
}

function Row(props: HTMLAttributes<HTMLTableRowElement>) {
  return <tr {...props} data-scope="table" data-part="row" />;
}

function Head(props: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th {...props} data-scope="table" data-part="head" />;
}

function Cell(props: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td {...props} data-scope="table" data-part="cell" />;
}

export type SortDirection = "asc" | "desc";

type SortableHeadProps = ThHTMLAttributes<HTMLTableCellElement> & {
  active?: boolean;
  direction?: SortDirection;
  onToggle?: () => void;
};

// 並べ替えの向きは aria-sort で表す。矢印は CSS がそれを見て描く
function SortableHead({
  active = false,
  direction = "asc",
  onToggle,
  children,
  ...props
}: SortableHeadProps) {
  return (
    <th
      aria-sort={
        active ? (direction === "asc" ? "ascending" : "descending") : undefined
      }
      {...props}
      data-scope="table"
      data-part="head"
    >
      <button
        type="button"
        onClick={onToggle}
        data-scope="table"
        data-part="sort-trigger"
      >
        {children}
      </button>
    </th>
  );
}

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

export const Table = {
  Root,
  Header,
  Body,
  Footer,
  Row,
  Head,
  SortableHead,
  Cell,
};

import { createContext, useContext, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  useControllable,
  type ComponentProps,
  type MaybeSignal,
} from "../hono-jsx";
import "./pagination.css";

// 見た目は pagination.css。getPageUrl を渡すとリンク、渡さなければボタンになる
export type PaginationPage =
  | { type: "page"; value: number }
  | { type: "ellipsis" };

type PaginationContextValue = {
  /** 現在のページ（1 から） */
  page: ReadonlySignal<number>;
  pageSize: number;
  /** 全件数 */
  count: number;
  totalPages: number;
  /** 番号と省略記号の並び */
  pages: ReadonlySignal<PaginationPage[]>;
  previousPage: ReadonlySignal<number | null>;
  nextPage: ReadonlySignal<number | null>;
  /** 現在のページに出す範囲。rows.slice(start, end) で使う */
  pageRange: ReadonlySignal<{ start: number; end: number }>;
  setPage: (page: number) => void;
};

type InternalContextValue = PaginationContextValue & {
  getPageUrl?: (details: { page: number; pageSize: number }) => string;
};

const PaginationContext = createContext<InternalContextValue | null>(null);

function usePagination() {
  const context = useContext(PaginationContext);
  if (!context)
    throw new Error("Pagination の部品は Pagination.Root の中に置く");
  return context;
}

const range = (start: number, end: number) =>
  Array.from({ length: Math.max(end - start + 1, 0) }, (_, i) => start + i);

// 両端の boundaryCount 個と、現在のページの左右 siblingCount 個を出し、間を省略記号にする。
// ページを移っても全体の幅が変わらないよう、端の近くでは省略しない側の番号を増やして個数をそろえる
function getPages(
  page: number,
  totalPages: number,
  siblingCount: number,
  boundaryCount: number,
): PaginationPage[] {
  // 現在のページと左右、両端、省略記号 2 つ
  const slots = siblingCount * 2 + 3 + boundaryCount * 2;
  const numbers = (start: number, end: number) =>
    range(start, end).map((value) => ({ type: "page" as const, value }));
  if (totalPages <= slots) return numbers(1, totalPages);

  const inner = slots - 1 - boundaryCount;
  const ellipsis = { type: "ellipsis" as const };
  const first = numbers(1, boundaryCount);
  const last = numbers(totalPages - boundaryCount + 1, totalPages);
  // 隠れる番号が 1 つだけなら、省略記号にせず番号を出す
  const hidesLeft = page - siblingCount > boundaryCount + 2;
  const hidesRight = page + siblingCount < totalPages - boundaryCount - 1;
  if (!hidesLeft) return [...numbers(1, inner), ellipsis, ...last];
  if (!hidesRight)
    return [...first, ellipsis, ...numbers(totalPages - inner + 1, totalPages)];
  return [
    ...first,
    ellipsis,
    ...numbers(page - siblingCount, page + siblingCount),
    ellipsis,
    ...last,
  ];
}

type RootProps = ComponentProps<"nav"> & {
  /** 全件数 */
  count: number;
  pageSize?: number;
  siblingCount?: number;
  boundaryCount?: number;
  /** 値でも signal でもよい */
  page?: MaybeSignal<number | undefined>;
  defaultPage?: number;
  onPageChange?: (details: { page: number; pageSize: number }) => void;
  /** 渡すと、番号と矢印がリンクになる。現在のページは URL から読んで page に渡す */
  getPageUrl?: (details: { page: number; pageSize: number }) => string;
};

function Root({
  count,
  pageSize = 10,
  siblingCount = 1,
  boundaryCount = 1,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  getPageUrl,
  ...props
}: RootProps) {
  const totalPages = Math.ceil(count / pageSize);
  const clamp = (value: number) =>
    Math.max(1, Math.min(value, Math.max(totalPages, 1)));
  const [current, change] = useControllable(pageProp, defaultPage, (next) =>
    onPageChange?.({ page: next, pageSize }),
  );
  const page = computed(() => clamp(current.value));
  const pages = computed(() =>
    getPages(page.value, totalPages, siblingCount, boundaryCount),
  );
  const previousPage = computed(() => (page.value > 1 ? page.value - 1 : null));
  const nextPage = computed(() =>
    page.value < totalPages ? page.value + 1 : null,
  );
  const pageRange = computed(() => {
    const start = (page.value - 1) * pageSize;
    return { start, end: Math.min(start + pageSize, count) };
  });
  return (
    <PaginationContext.Provider
      value={{
        page,
        pageSize,
        count,
        totalPages,
        pages,
        previousPage,
        nextPage,
        pageRange,
        setPage: (value) => {
          const next = clamp(value);
          if (next !== page.peek()) change(next);
        },
        getPageUrl,
      }}
    >
      <nav
        aria-label="pagination"
        {...props}
        data-scope="pagination"
        data-part="root"
      />
    </PaginationContext.Provider>
  );
}

type TriggerProps = Omit<ComponentProps<"button">, "disabled"> & {
  disabled?: boolean;
  /** ルーターの Link などを渡す */
  asChild?: boolean;
};

type TargetProps = TriggerProps & {
  part: string;
  /** 移る先のページ。null なら押せない */
  target: number | null;
};

// 番号と矢印の共通部分
function Target({
  part,
  target,
  asChild = false,
  disabled: disabledProp,
  onClick,
  ...props
}: TargetProps) {
  const { pageSize, setPage, getPageUrl } = usePagination();
  const disabled = disabledProp || target === null;
  const attrs = { "data-scope": "pagination", "data-part": part };

  if (getPageUrl && !asChild) {
    // 押せないリンクは href を付けない
    return (
      <a
        {...(disabled
          ? { role: "link", "aria-disabled": "true" }
          : { href: getPageUrl({ page: target, pageSize }) })}
        {...(props as ComponentProps<"a">)}
        onClick={onClick}
        {...attrs}
      />
    );
  }

  const handleClick = (event: MouseEvent) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
    if (!event.defaultPrevented) setPage(target);
  };
  if (asChild) {
    return (
      <Slot
        aria-disabled={disabled ? "true" : undefined}
        tabindex={disabled ? -1 : undefined}
        {...props}
        onClick={handleClick}
        {...attrs}
      />
    );
  }
  return (
    <button
      {...props}
      type="button"
      disabled={disabled}
      onClick={handleClick}
      {...attrs}
    />
  );
}

type ItemProps = Omit<TriggerProps, "type" | "value"> & {
  value: number;
  /** Context の pages の要素をそのまま展開して渡せるように受ける。使わない */
  type?: "page";
};

function Item({ value, ...props }: ItemProps) {
  const { page, totalPages } = usePagination();
  const ariaCurrent = computed(() =>
    value === page.value ? "page" : undefined,
  );
  return (
    <Target
      aria-label={
        totalPages > 1 && value === totalPages
          ? `last page, page ${value}`
          : `page ${value}`
      }
      aria-current={ariaCurrent}
      {...props}
      type={undefined}
      part="item"
      target={value}
    />
  );
}

// 矢印の 4 つは、中身が無ければ CSS が矢印を描く
function PrevTrigger(props: TriggerProps) {
  const { previousPage } = usePagination();
  return (
    <Target
      aria-label="previous page"
      {...props}
      part="prev-trigger"
      target={previousPage.value}
    />
  );
}

function NextTrigger(props: TriggerProps) {
  const { nextPage } = usePagination();
  return (
    <Target
      aria-label="next page"
      {...props}
      part="next-trigger"
      target={nextPage.value}
    />
  );
}

function FirstTrigger(props: TriggerProps) {
  const { previousPage } = usePagination();
  return (
    <Target
      aria-label="first page"
      {...props}
      part="first-trigger"
      target={previousPage.value && 1}
    />
  );
}

function LastTrigger(props: TriggerProps) {
  const { nextPage, totalPages } = usePagination();
  return (
    <Target
      aria-label="last page"
      {...props}
      part="last-trigger"
      target={nextPage.value && totalPages}
    />
  );
}

function Ellipsis({ children = "…", ...props }: ComponentProps<"span">) {
  return (
    <span {...props} data-scope="pagination" data-part="ellipsis">
      {children}
    </span>
  );
}

/**
 * 描き直しで外れたフォーカスを戻す。hono 5.0.3 は、複数の要素を返す部品の後ろに別の要素があると、
 * 描き直すたびに要素を入れ直すので、番号を押すとフォーカスが外れる
 */
function useKeepFocus() {
  if (typeof document === "undefined") return;
  const focused = document.activeElement as HTMLElement | null;
  queueMicrotask(() => {
    if (focused?.isConnected && document.activeElement === document.body)
      focused.focus({ preventScroll: true });
  });
}

/** 番号の並びと、現在の状態を読む。ページを移ると変わるものは signal */
function Context({
  children,
}: {
  children: (context: PaginationContextValue) => Child;
}) {
  useKeepFocus();
  return <>{children(usePagination())}</>;
}

export const Pagination = {
  Root,
  Item,
  PrevTrigger,
  NextTrigger,
  FirstTrigger,
  LastTrigger,
  Ellipsis,
  Context,
};

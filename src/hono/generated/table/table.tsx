import type { ComponentProps } from "../hono-jsx";
import "./table.css";

// 見た目は table.css が当てる。emphasis などは root に属性で出し、中の part は CSS の変数で受け取る
export type TableSize = "sm" | "md" | "lg";

type RootProps = ComponentProps<"table"> & {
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

function Header(props: ComponentProps<"thead">) {
  return <thead {...props} data-scope="table" data-part="header" />;
}

function Body(props: ComponentProps<"tbody">) {
  return <tbody {...props} data-scope="table" data-part="body" />;
}

function Footer(props: ComponentProps<"tfoot">) {
  return <tfoot {...props} data-scope="table" data-part="footer" />;
}

function Row(props: ComponentProps<"tr">) {
  return <tr {...props} data-scope="table" data-part="row" />;
}

function Head(props: ComponentProps<"th">) {
  return <th {...props} data-scope="table" data-part="head" />;
}

function Cell(props: ComponentProps<"td">) {
  return <td {...props} data-scope="table" data-part="cell" />;
}

export type SortDirection = "asc" | "desc";

type SortableHeadProps = ComponentProps<"th"> & {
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

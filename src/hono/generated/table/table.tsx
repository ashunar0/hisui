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

type RowProps = ComponentProps<"tr"> & {
  /** 選択中の行。見た目だけを変える。選択中であることは、行の中のチェックボックスなどで伝える */
  selected?: boolean;
  /** 該当なしの行。Cell を 1 つだけ置き、colSpan で全部の列をまたぐ */
  empty?: boolean;
};

function Row({ selected, empty, ...props }: RowProps) {
  return (
    <tr
      data-selected={flag(selected)}
      data-empty={flag(empty)}
      {...props}
      data-scope="table"
      data-part="row"
    />
  );
}

type CellLook = {
  /** 金額や件数。右に寄せ、数字の幅をそろえる */
  numeric?: boolean;
  /** 横の揃え。指定しなければ start */
  align?: "start" | "center" | "end";
  /** 列を中身の幅まで縮め、折り返さない */
  fit?: boolean;
};

// HTML の古い align 属性と名前が重なるので、外しておく
type HeadProps = Omit<ComponentProps<"th">, "align"> & CellLook;
type CellProps = Omit<ComponentProps<"td">, "align"> & CellLook;

function Head({ numeric, align, fit, ...props }: HeadProps) {
  return (
    <th
      scope="col"
      data-numeric={flag(numeric)}
      data-align={align}
      data-fit={flag(fit)}
      {...props}
      data-scope="table"
      data-part="head"
    />
  );
}

function Cell({ numeric, align, fit, ...props }: CellProps) {
  return (
    <td
      data-numeric={flag(numeric)}
      data-align={align}
      data-fit={flag(fit)}
      {...props}
      data-scope="table"
      data-part="cell"
    />
  );
}

/** 行の見出しにするセル。見た目は Cell と同じ */
function RowHeader({ numeric, align, fit, ...props }: HeadProps) {
  return (
    <th
      scope="row"
      data-numeric={flag(numeric)}
      data-align={align}
      data-fit={flag(fit)}
      {...props}
      data-scope="table"
      data-part="cell"
    />
  );
}

export type SortDirection = "asc" | "desc";

type SortableHeadProps = HeadProps & {
  active?: boolean;
  direction?: SortDirection;
  onToggle?: () => void;
};

// 並べ替えの向きは aria-sort で表す。矢印は CSS がそれを見て描く
function SortableHead({
  active = false,
  direction = "asc",
  onToggle,
  numeric,
  align,
  fit,
  children,
  ...props
}: SortableHeadProps) {
  return (
    <th
      scope="col"
      data-numeric={flag(numeric)}
      data-align={align}
      data-fit={flag(fit)}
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
  RowHeader,
};

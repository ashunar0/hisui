import type { HTMLAttributes, LiHTMLAttributes, OlHTMLAttributes } from "react";
import "./list.css";

// 見た目は list.css が当てる。ここは属性を出すだけ
type ListRootProps = OlHTMLAttributes<HTMLOListElement> & {
  /** plain は行頭の印を消す。List.Indicator でアイコンを置くときに使う */
  variant?: "marker" | "plain";
  as?: "ul" | "ol";
};

function Root({ variant, as: Tag = "ul", ...props }: ListRootProps) {
  return (
    <Tag
      data-variant={variant}
      data-ordered={Tag === "ol" ? "" : undefined}
      {...(props as HTMLAttributes<HTMLElement>)}
      data-scope="list"
      data-part="root"
    />
  );
}

function Item(props: LiHTMLAttributes<HTMLLIElement>) {
  return <li {...props} data-scope="list" data-part="item" />;
}

function Indicator(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} data-scope="list" data-part="indicator" />;
}

export const List = { Root, Item, Indicator };

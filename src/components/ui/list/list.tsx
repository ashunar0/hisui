import type { HTMLAttributes, LiHTMLAttributes, OlHTMLAttributes } from "react";
import "./list.css";

// 見た目は list.css が当てる。ここは属性を出すだけ
type ListRootProps = OlHTMLAttributes<HTMLOListElement> & {
  /** 行頭の印を消す。List.Indicator でアイコンを置くときに使う */
  unmarked?: boolean;
  as?: "ul" | "ol";
};

function Root({ unmarked, as: Tag = "ul", ...props }: ListRootProps) {
  return (
    <Tag
      data-unmarked={unmarked ? "" : undefined}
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

import type { ComponentProps } from "../hono-jsx";
import "./description-list.css";

// 項目名と値の並び（申請の詳細など）。見た目は description-list.css
function Root(props: ComponentProps<"dl">) {
  return <dl {...props} data-scope="description-list" data-part="root" />;
}

type ItemProps = ComponentProps<"div"> & {
  /** 項目名と値の縦の位置。指定しなければ、項目名を値の 1 行目の文字とそろえる。center は、値がアイコンと名前を並べた 1 行のときに使う */
  align?: "baseline" | "center";
};

function Item({ align, ...props }: ItemProps) {
  return (
    <div
      data-align={align}
      {...props}
      data-scope="description-list"
      data-part="item"
    />
  );
}

function Term(props: ComponentProps<"dt">) {
  return <dt {...props} data-scope="description-list" data-part="term" />;
}

function Details(props: ComponentProps<"dd">) {
  return <dd {...props} data-scope="description-list" data-part="details" />;
}

export const DescriptionList = { Root, Item, Term, Details };

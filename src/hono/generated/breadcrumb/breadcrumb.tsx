import type { ComponentProps } from "../hono-jsx";
import { Slot } from "@/lib/slot";
import "./breadcrumb.css";

// 見た目は breadcrumb.css が当てる。ここは属性を出すだけ
type LiProps = ComponentProps<"li">;

function Root(props: ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Breadcrumb"
      {...props}
      data-scope="breadcrumb"
      data-part="root"
    />
  );
}

function List(props: ComponentProps<"ol">) {
  return <ol {...props} data-scope="breadcrumb" data-part="list" />;
}

function Item(props: LiProps) {
  return <li {...props} data-scope="breadcrumb" data-part="item" />;
}

type LinkProps = ComponentProps<"a"> & {
  /** 子の要素に属性だけを渡す。ルーターの Link に使う */
  asChild?: boolean;
};

function Link({ asChild = false, ...props }: LinkProps) {
  const Comp = asChild ? Slot : "a";
  return <Comp {...props} data-scope="breadcrumb" data-part="link" />;
}

function CurrentLink(props: ComponentProps<"span">) {
  return (
    <span
      aria-current="page"
      {...props}
      data-scope="breadcrumb"
      data-part="current-link"
    />
  );
}

// 区切りは、置かなくても CSS が item の間に描く。絵柄を替えるときだけ置く。<ol> の直下に置けるのは <li> だけなので、li にして読み上げから外す
function Separator(props: LiProps) {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      {...props}
      data-scope="breadcrumb"
      data-part="separator"
    />
  );
}

// 中身が無ければ CSS が「…」の印を描く
function Ellipsis(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label="More breadcrumbs"
      {...props}
      data-scope="breadcrumb"
      data-part="ellipsis"
    />
  );
}

export const Breadcrumb = {
  Root,
  List,
  Item,
  Link,
  CurrentLink,
  Separator,
  Ellipsis,
};

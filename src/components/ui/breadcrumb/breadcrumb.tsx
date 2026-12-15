import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  LiHTMLAttributes,
  OlHTMLAttributes,
} from "react";
import "./breadcrumb.css";

// 見た目は breadcrumb.css が当てる。ここは属性を出すだけ
type LiProps = LiHTMLAttributes<HTMLLIElement>;

function Root(props: HTMLAttributes<HTMLElement>) {
  return (
    <nav
      aria-label="Breadcrumb"
      {...props}
      data-scope="breadcrumb"
      data-part="root"
    />
  );
}

function List(props: OlHTMLAttributes<HTMLOListElement>) {
  return <ol {...props} data-scope="breadcrumb" data-part="list" />;
}

function Item(props: LiProps) {
  return <li {...props} data-scope="breadcrumb" data-part="item" />;
}

function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} data-scope="breadcrumb" data-part="link" />;
}

function CurrentLink(props: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-current="page"
      {...props}
      data-scope="breadcrumb"
      data-part="current-link"
    />
  );
}

// 区切り。中身が無ければ CSS が矢印を描く。<ol> の直下に置けるのは <li> だけなので、li にして読み上げから外す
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
function Ellipsis(props: ButtonHTMLAttributes<HTMLButtonElement>) {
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

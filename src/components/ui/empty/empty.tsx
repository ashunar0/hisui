import type { HTMLAttributes } from "react";
import "./empty.css";

// 見た目は empty.css が当てる。ここは属性を出すだけ
type DivProps = HTMLAttributes<HTMLDivElement>;

function Root(props: DivProps) {
  return <div {...props} data-scope="empty" data-part="root" />;
}

function Icon(props: DivProps) {
  return <div {...props} data-scope="empty" data-part="icon" />;
}

function Title(props: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 {...props} data-scope="empty" data-part="title" />;
}

function Description(props: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} data-scope="empty" data-part="description" />;
}

function Actions(props: DivProps) {
  return <div {...props} data-scope="empty" data-part="actions" />;
}

export const Empty = { Root, Icon, Title, Description, Actions };

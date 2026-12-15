import type { HTMLAttributes } from "react";
import "./alert.css";

// 見た目は alert.css が data-* 属性に当てる。ここは属性を出すだけ
type DivProps = HTMLAttributes<HTMLDivElement>;

type Tone = "neutral" | "accent" | "success" | "danger" | "warning" | "info";

function Root({ tone, ...props }: DivProps & { tone?: Tone }) {
  return (
    <div
      role="alert"
      data-tone={tone}
      {...props}
      data-scope="alert"
      data-part="root"
    />
  );
}

function Icon(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} data-scope="alert" data-part="icon" />;
}

function Title(props: DivProps) {
  return <div {...props} data-scope="alert" data-part="title" />;
}

function Description(props: DivProps) {
  return <div {...props} data-scope="alert" data-part="description" />;
}

function Actions(props: DivProps) {
  return <div {...props} data-scope="alert" data-part="actions" />;
}

export const Alert = { Root, Icon, Title, Description, Actions };

import type { HTMLAttributes } from "react";
import { Slot } from "@/lib/slot";
import "./card.css";

// 見た目は card.css が data-* 属性に当てる。ここは属性を出すだけ
type DivProps = HTMLAttributes<HTMLDivElement>;

type Emphasis = "solid" | "subtle" | "outline" | "surface" | "plain";
type Size = "xs" | "sm" | "md" | "lg";

type RootProps = DivProps & {
  emphasis?: Emphasis;
  size?: Size;
  elevated?: boolean;
  divided?: boolean;
  asChild?: boolean;
};

// 真偽の属性は、真なら空文字で付け、偽なら付けない
const flag = (value: boolean | undefined) => (value ? "" : undefined);

function Root({
  emphasis,
  size,
  elevated,
  divided,
  asChild = false,
  ...props
}: RootProps) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-emphasis={emphasis}
      data-size={size}
      data-elevated={flag(elevated)}
      data-divided={flag(divided)}
      {...props}
      data-scope="card"
      data-part="root"
    />
  );
}

function Header(props: DivProps) {
  return <div {...props} data-scope="card" data-part="header" />;
}

// 既定は h3。見出しのレベルを替えるときは asChild で要素を渡す
function Title({
  asChild = false,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "h3";
  return <Comp {...props} data-scope="card" data-part="title" />;
}

function Description(props: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...props} data-scope="card" data-part="description" />;
}

function Body(props: DivProps) {
  return <div {...props} data-scope="card" data-part="body" />;
}

function Footer(props: DivProps) {
  return <div {...props} data-scope="card" data-part="footer" />;
}

export const Card = {
  Root,
  Header,
  Title,
  Description,
  Body,
  Footer,
};

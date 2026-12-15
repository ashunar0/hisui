import type { HTMLAttributes } from "react";
import "./stack.css";

// 見た目は stack.css が data-* 属性に当てる。ここは属性を出すだけ。
// 既定値（縦・gap md・折り返さない・align は縦で stretch / 横で center）は契約が決めている
type Gap = "none" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type Align = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between";

type StackProps = HTMLAttributes<HTMLDivElement> & {
  /** 指定しなければ縦 */
  direction?: "row";
  gap?: Gap;
  align?: Align;
  justify?: Justify;
  wrap?: boolean;
};

function Stack({ direction, gap, align, justify, wrap, ...props }: StackProps) {
  return (
    <div
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? "" : undefined}
      {...props}
      data-scope="stack"
      data-part="root"
    />
  );
}

export { Stack };

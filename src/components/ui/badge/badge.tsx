import type { HTMLAttributes } from "react";
import "./badge.css";

// 見た目は badge.css が data-* 属性に当てる。ここは属性を出すだけ
type Tone = "neutral" | "accent" | "success" | "danger" | "warning" | "info";
type Emphasis = "solid" | "subtle" | "outline" | "surface" | "plain";
type Size = "xs" | "sm" | "md" | "lg";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: Tone;
  emphasis?: Emphasis;
  size?: Size;
};

function Badge({ tone, emphasis, size, ...props }: BadgeProps) {
  return (
    <span
      data-tone={tone}
      data-emphasis={emphasis}
      data-size={size}
      {...props}
      data-scope="badge"
      data-part="root"
    />
  );
}

export { Badge };
export type { BadgeProps };

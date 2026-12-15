import type { HTMLAttributes } from "react";
import "./separator.css";

// 見た目は separator.css が data-* 属性に当てる。ここは属性を出すだけ
type Orientation = "horizontal" | "vertical";

type SeparatorProps = HTMLAttributes<HTMLDivElement> & {
  orientation?: Orientation;
  decorative?: boolean;
};

function Separator({
  orientation,
  decorative = true,
  ...props
}: SeparatorProps) {
  return (
    <div
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : (orientation ?? "horizontal")}
      data-orientation={orientation}
      {...props}
      data-scope="separator"
      data-part="root"
    />
  );
}

export { Separator };

import type { JSXElement } from "../hono-jsx";
import { Slot } from "@/lib/slot";
import "./icon.css";

// 子の svg（lucide-react のアイコンなど）に data-scope="icon" を付ける。見た目は icon.css
type IconProps = {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  children: JSXElement;
};

function Icon({ size, children }: IconProps) {
  return (
    <Slot data-scope="icon" data-part="root" data-size={size} aria-hidden="true">
      {children}
    </Slot>
  );
}

export { Icon };

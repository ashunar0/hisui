import type { ComponentProps } from "react";
import "./kbd.css";

// 見た目は kbd.css が当てる。ここは属性を出すだけ
function Kbd(props: ComponentProps<"kbd">) {
  return <kbd {...props} data-scope="kbd" data-part="root" />;
}

export { Kbd };

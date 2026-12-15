import type { HTMLAttributes } from "react";
import "./kbd.css";

// 見た目は kbd.css が当てる。ここは属性を出すだけ
function Kbd(props: HTMLAttributes<HTMLElement>) {
  return <kbd {...props} data-scope="kbd" data-part="root" />;
}

export { Kbd };

import type { ComponentProps } from "../hono-jsx";
import "./kbd.css";

// 見た目は kbd.css が当てる。ここは属性を出すだけ
function Kbd(props: ComponentProps<"div">) {
  return <kbd {...props} data-scope="kbd" data-part="root" />;
}

export { Kbd };

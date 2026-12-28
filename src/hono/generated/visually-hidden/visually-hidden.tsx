import type { ComponentProps } from "../hono-jsx";
import "./visually-hidden.css";

/** 画面には出さず、読み上げにだけ出す文。リンクやボタンは、フォーカスの位置が見えなくなるので入れない */
function VisuallyHidden(props: ComponentProps<"span">) {
  return <span {...props} data-scope="visually-hidden" data-part="root" />;
}

export { VisuallyHidden };

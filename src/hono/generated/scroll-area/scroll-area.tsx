import type { ComponentProps } from "../hono-jsx";
import "./scroll-area.css";

// 見た目は scroll-area.css。スクロールバーはブラウザのもので、色と太さだけを変える
function Root(props: ComponentProps<"div">) {
  return <div {...props} data-scope="scroll-area" data-part="root" />;
}

// Safari は、スクロールする箱にキーボードでフォーカスできない。補わないと、中にボタンやリンクが無いとき、
// キーボードだけではスクロールできない
function Viewport(props: ComponentProps<"div">) {
  return (
    <div
      tabindex={0}
      {...props}
      data-scope="scroll-area"
      data-part="viewport"
    />
  );
}

function Content(props: ComponentProps<"div">) {
  return <div {...props} data-scope="scroll-area" data-part="content" />;
}

export const ScrollArea = { Root, Viewport, Content };

import type { ComponentProps } from "../hono-jsx";
import "./affix.css";

/** 入力欄の外に添える単位（円、年など）。読み上げないので、単位の意味はラベルか aria-label に書く */
function Affix(props: ComponentProps<"span">) {
  return (
    <span aria-hidden="true" {...props} data-scope="affix" data-part="root" />
  );
}

export { Affix };

import type { ComponentProps } from "../hono-jsx";
import "./actions.css";

// ボタンを並べる行。見た目は actions.css
type ActionsProps = ComponentProps<"div"> & {
  /** 指定しなければ右寄せ */
  align?: "start" | "between";
};

function Actions({ align, ...props }: ActionsProps) {
  return (
    <div data-align={align} {...props} data-scope="actions" data-part="root" />
  );
}

export { Actions };

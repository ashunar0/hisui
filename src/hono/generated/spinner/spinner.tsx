import type { ComponentProps } from "../hono-jsx";
import "./spinner.css";

// 見た目は spinner.css が当てる。ここは属性を出すだけ
function Spinner(props: ComponentProps<"span">) {
  return (
    <span
      role="status"
      aria-label="Loading"
      {...props}
      data-scope="spinner"
      data-part="root"
    />
  );
}

export { Spinner };

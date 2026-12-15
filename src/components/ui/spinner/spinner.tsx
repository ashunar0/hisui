import type { HTMLAttributes } from "react";
import "./spinner.css";

// 見た目は spinner.css が当てる。ここは属性を出すだけ
function Spinner(props: HTMLAttributes<HTMLSpanElement>) {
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

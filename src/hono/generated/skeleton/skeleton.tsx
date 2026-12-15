import type { ComponentProps } from "../hono-jsx";
import "./skeleton.css";

// 見た目は skeleton.css が当てる。ここは属性を出すだけ
function Skeleton(props: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      {...props}
      data-scope="skeleton"
      data-part="root"
    />
  );
}

export { Skeleton };

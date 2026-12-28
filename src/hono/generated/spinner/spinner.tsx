import type { ComponentProps } from "../hono-jsx";
import { VisuallyHidden } from "../visually-hidden";
import "./spinner.css";

type SpinnerProps = ComponentProps<"span"> & {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** 読み上げる文。画面には出ない */
  label?: string;
};

/**
 * 処理中を示す、くるくる回る絵。絵は spinner.css が描く。
 * 隣に「読み込み中」などの文字があるときは、二重に読み上げないように aria-hidden="true" を渡す
 */
function Spinner({ size, label = "読み込み中", ...props }: SpinnerProps) {
  return (
    <span
      data-size={size}
      role="status"
      {...props}
      data-scope="spinner"
      data-part="root"
    >
      <VisuallyHidden>{label}</VisuallyHidden>
    </span>
  );
}

export { Spinner };

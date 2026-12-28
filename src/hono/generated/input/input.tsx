import type { Child } from "hono/jsx";
import type { ComponentProps } from "../hono-jsx";
import "./input.css";

// 見た目は input.css が当てる。ここは属性を出すだけ
export type InputProps = Omit<ComponentProps<"input">, "size"> & {
  emphasis?: "outline" | "subtle";
  /** 下線だけの形にする */
  flushed?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  invalid?: boolean;
  /** 金額や数量だけを入れる欄。右に寄せ、数字の幅をそろえる。スマートフォンでは数字のキーボードを出す */
  numeric?: boolean;
  /** 枠の内側の左に置く飾りのアイコン。読み上げない */
  icon?: Child;
};

function Input({
  emphasis,
  flushed,
  size,
  invalid,
  numeric,
  icon,
  "aria-invalid": ariaInvalid,
  readOnly,
  ...props
}: InputProps) {
  const input = (
    <input
      inputmode={numeric ? "numeric" : undefined}
      data-numeric={numeric ? "" : undefined}
      aria-invalid={invalid ? "true" : ariaInvalid}
      data-emphasis={emphasis}
      data-flushed={flushed ? "" : undefined}
      data-size={size}
      {...props}
      // Hono JSX のサーバー側では、false を渡しても属性が出て、読み取り専用になる
      readOnly={readOnly || undefined}
      data-scope="input"
      data-part="root"
    />
  );
  if (!icon) return input;
  // className などの props は、アイコンの有無に関係なく入力欄に渡る
  return (
    <span data-size={size} data-scope="input" data-part="control">
      <span aria-hidden="true" data-scope="input" data-part="icon">
        {icon}
      </span>
      {input}
    </span>
  );
}

export { Input };

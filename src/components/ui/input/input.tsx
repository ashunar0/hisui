import type { ComponentProps } from "react";
import "./input.css";

// 見た目は input.css が当てる。ここは属性を出すだけ
type InputVariant = "outline" | "subtle" | "flushed";
type InputSize = "xs" | "sm" | "md" | "lg";

type InputProps = Omit<ComponentProps<"input">, "size"> & {
  variant?: InputVariant;
  size?: InputSize;
  invalid?: boolean;
};

function Input({
  variant,
  size,
  invalid,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  return (
    <input
      aria-invalid={invalid || ariaInvalid}
      // variant を契約のどの軸で表すかは決まっていない。暫定で、塗り方は data-emphasis、
      // 下線だけの形は Input だけの切り替えなので data-flushed にしている
      data-emphasis={variant === "subtle" ? "subtle" : undefined}
      data-flushed={variant === "flushed" ? "" : undefined}
      data-size={size}
      {...props}
      data-scope="input"
      data-part="root"
    />
  );
}

export { Input };

"use client";

import {
  useEffect,
  useRef,
  type ComponentProps,
  type HTMLAttributes,
} from "react";
import "./checkbox.css";

// 見た目は checkbox.css が素の <input type="checkbox"> に当てる。状態は :checked などの疑似クラスで見る
type ControlProps = Omit<ComponentProps<"input">, "type" | "size"> & {
  /** 一部だけ選択されている状態。HTML の属性が無いので、JS で input に設定する */
  indeterminate?: boolean;
  invalid?: boolean;
};

// <label> なので、中の Control と Label は id なしで結び付く
function Root(props: ComponentProps<"label">) {
  return <label {...props} data-scope="checkbox" data-part="root" />;
}

function Control({
  indeterminate = false,
  invalid,
  ref,
  "aria-invalid": ariaInvalid,
  ...props
}: ControlProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  // クリックするとブラウザが indeterminate を外すので、描画のたびに props の値に合わせる
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });
  return (
    <input
      aria-invalid={invalid || ariaInvalid}
      {...props}
      ref={(node) => {
        inputRef.current = node;
        if (typeof ref === "function") return ref(node);
        if (ref) ref.current = node;
      }}
      type="checkbox"
      data-scope="checkbox"
      data-part="control"
    />
  );
}

function Label(props: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} data-scope="checkbox" data-part="label" />;
}

// 並べるだけ。名前は aria-label か aria-labelledby で渡す
function Group(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <div role="group" {...props} data-scope="checkbox" data-part="group" />
  );
}

export const Checkbox = {
  Root,
  Control,
  Label,
  Group,
};

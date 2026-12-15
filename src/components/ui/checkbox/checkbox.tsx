"use client";

import { useContext, useEffect, useRef, type ComponentProps } from "react";
import { FieldContext, useFieldControlProps } from "../field-context";
import { undoToggle } from "../field-context/read-only";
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
  readOnly: readOnlyProp,
  onClick,
  onChange,
  ref,
  ...rest
}: ControlProps) {
  const fieldReadOnly = useContext(FieldContext)?.readOnly;
  const readOnly = readOnlyProp ?? fieldReadOnly;
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps(rest);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // クリックするとブラウザが indeterminate を外すので、描画のたびに props の値に合わせる
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });
  return (
    <input
      aria-invalid={invalid ? "true" : ariaInvalid}
      aria-readonly={readOnly ? "true" : undefined}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (readOnly) event.preventDefault();
      }}
      onChange={(event) => {
        if (readOnly) undoToggle(event);
        else onChange?.(event);
      }}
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

function Label(props: ComponentProps<"span">) {
  return <span {...props} data-scope="checkbox" data-part="label" />;
}

// 並べるだけ。名前は、Field の中なら Field.Label、外なら aria-label か aria-labelledby で付ける
function Group(props: ComponentProps<"div">) {
  const field = useContext(FieldContext);
  const group = (
    <div
      role="group"
      aria-labelledby={field?.labelId}
      aria-describedby={field?.describedBy}
      {...props}
      data-scope="checkbox"
      data-part="group"
    />
  );
  if (!field) return group;
  // Field の id と required は 1 つの入力欄のものなので、複数の Control には渡さない
  return (
    <FieldContext.Provider
      value={{
        ...field,
        controlId: undefined,
        describedBy: undefined,
        required: undefined,
      }}
    >
      {group}
    </FieldContext.Provider>
  );
}

export const Checkbox = {
  Root,
  Control,
  Label,
  Group,
};

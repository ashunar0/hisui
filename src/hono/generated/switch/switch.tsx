import { useContext } from "hono/jsx";
import type { ComponentProps } from "../hono-jsx";
import { FieldContext, useFieldControlProps } from "../field-context";
import { undoToggle } from "../field-context/read-only";
import "./switch.css";

// 見た目は switch.css が素の <input type="checkbox" role="switch"> に当てる。状態は :checked などの疑似クラスで見る
type ControlProps = Omit<ComponentProps<"input">, "type" | "role" | "size"> & {
  invalid?: boolean;
};

// <label> なので、中の Control と Label は id なしで結び付く
function Root(props: ComponentProps<"label">) {
  return <label {...props} data-scope="switch" data-part="root" />;
}

/** 丸いつまみも CSS が描く */
function Control({
  readOnly: readOnlyProp,
  onClick,
  onChange,
  ...controlProps
}: ControlProps) {
  const fieldReadOnly = useContext(FieldContext)?.readOnly;
  const readOnly = readOnlyProp ?? fieldReadOnly;
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps(controlProps);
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
      type="checkbox"
      role="switch"
      data-scope="switch"
      data-part="control"
    />
  );
}

function Label(props: ComponentProps<"span">) {
  return <span {...props} data-scope="switch" data-part="label" />;
}

export const Switch = {
  Root,
  Control,
  Label,
};

"use client";

import {
  createContext,
  useContext,
  useId,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { FieldContext, useFieldControlProps } from "../field-context";
import type { InputProps } from "../input";
// 入力欄の見た目は単体の Input と同じなので、CSS を共有する
import "../input/input.css";
import "./password-input.css";

// 見た目は input.css と password-input.css が当てる。表示の切り替え（input の type の変更）だけ JS が要る
type ContextValue = Pick<
  InputProps,
  "emphasis" | "flushed" | "size" | "disabled" | "invalid"
> & {
  inputId?: string;
  visible: boolean;
  toggle: () => void;
};

const PasswordInputContext = createContext<ContextValue>({
  visible: false,
  toggle: () => {},
});

type RootProps = ComponentProps<"div"> &
  Pick<
    InputProps,
    "emphasis" | "flushed" | "size" | "disabled" | "invalid"
  > & {
    visible?: boolean;
    defaultVisible?: boolean;
    onVisibilityChange?: (details: { visible: boolean }) => void;
  };

function Root({
  emphasis,
  flushed,
  size,
  disabled,
  invalid,
  visible: visibleProp,
  defaultVisible = false,
  onVisibilityChange,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const [visibleState, setVisibleState] = useState(defaultVisible);
  const visible = visibleProp ?? visibleState;
  return (
    <PasswordInputContext.Provider
      value={{
        emphasis,
        flushed,
        size,
        disabled: disabled ?? field?.disabled,
        invalid,
        inputId: field?.controlId ?? generatedId,
        visible,
        toggle: () => {
          setVisibleState(!visible);
          onVisibilityChange?.({ visible: !visible });
        },
      }}
    >
      <div {...props} data-scope="password-input" data-part="root" />
    </PasswordInputContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  return (
    <label
      htmlFor={useContext(PasswordInputContext).inputId}
      {...props}
      data-scope="password-input"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<"div">) {
  return <div {...props} data-scope="password-input" data-part="control" />;
}

// 見た目の指定（emphasis / flushed / size）は Root で受ける
type PasswordInputInputProps = Omit<
  InputProps,
  "type" | "emphasis" | "flushed" | "size" | "numeric" | "icon"
>;

function Input(inputProps: PasswordInputInputProps) {
  const root = useContext(PasswordInputContext);
  const fieldReadOnly = useContext(FieldContext)?.readOnly;
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps({
    ...inputProps,
    disabled: inputProps.disabled ?? root.disabled,
    invalid: inputProps.invalid ?? root.invalid,
  });
  return (
    <input
      autoComplete="current-password"
      autoCapitalize="off"
      spellCheck="false"
      aria-invalid={invalid ? "true" : ariaInvalid}
      data-emphasis={root.emphasis}
      data-flushed={root.flushed ? "" : undefined}
      data-size={root.size}
      {...props}
      id={props.id ?? root.inputId}
      readOnly={(props.readOnly ?? fieldReadOnly) || undefined}
      type={root.visible ? "text" : "password"}
      data-scope="password-input"
      data-part="input"
    />
  );
}

function VisibilityTrigger({
  children,
  onClick,
  onMouseDown,
  ...props
}: ComponentProps<"button">) {
  const { disabled, visible, toggle } = useContext(PasswordInputContext);
  return (
    <button
      type="button"
      aria-label={visible ? "Hide password" : "Show password"}
      disabled={disabled}
      {...props}
      // 押しても、入力欄のフォーカスと入力位置を保つ
      onMouseDown={(event) => {
        onMouseDown?.(event);
        event.preventDefault();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
      data-scope="password-input"
      data-part="visibility-trigger"
    >
      {children ?? <Indicator />}
    </button>
  );
}

/** 表示中は children、非表示のときは fallback を出す。どちらも省略すると、CSS が目のアイコンを描く */
function Indicator({
  children,
  fallback,
  ...props
}: ComponentProps<"span"> & { fallback?: ReactNode }) {
  const { visible } = useContext(PasswordInputContext);
  return (
    <span
      aria-hidden="true"
      {...props}
      data-visible={visible ? "" : undefined}
      data-scope="password-input"
      data-part="indicator"
    >
      {visible ? children : fallback}
    </span>
  );
}

export const PasswordInput = {
  Root,
  Label,
  Control,
  Input,
  VisibilityTrigger,
  Indicator,
};

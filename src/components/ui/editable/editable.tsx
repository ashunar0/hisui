"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import { createEditableBehavior, type EditableConfig } from "./editable-behavior";
// 枠の見た目は単体の Input と同じなので、CSS を共有する
import "../input/input.css";
import "./editable.css";

// 見た目は editable.css、確定と取り消しとフォーカスの移動は editable-behavior.ts。
// ここは、値と編集中かどうかを持つことと、HTML を出すことだけをする
type EditableContextValue = EditableConfig & {
  inputId: string;
  labelId: string;
  previewId: string;
  activationMode: "focus" | "click" | "dblclick" | "none";
  placeholder?: string;
  maxLength?: number;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  required?: boolean;
  behavior: ReturnType<typeof createEditableBehavior>;
  reset: () => void;
};

const EditableContext = createContext<EditableContextValue | null>(null);

function useEditable() {
  const context = useContext(EditableContext);
  if (!context) throw new Error("Editable の部品は Editable.Root の中に置く");
  return context;
}

type RootProps = Omit<ComponentProps<"div">, "defaultValue"> &
  Partial<
    Pick<
      EditableContextValue,
      | "value"
      | "onValueCommit"
      | "onValueRevert"
      | "activationMode"
      | "submitMode"
      | "selectOnFocus"
      | "placeholder"
      | "maxLength"
      | "name"
      | "disabled"
      | "invalid"
      | "readOnly"
      | "required"
    >
  > & {
    defaultValue?: string;
    onValueChange?: (details: { value: string }) => void;
    edit?: boolean;
    defaultEdit?: boolean;
    onEditChange?: (details: { edit: boolean }) => void;
  };

function Root({
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  onValueRevert,
  edit,
  defaultEdit = false,
  onEditChange,
  activationMode = "focus",
  submitMode = "both",
  selectOnFocus = true,
  placeholder,
  maxLength,
  name,
  disabled,
  invalid,
  readOnly,
  required,
  ref,
  onBlur,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const inputId = field?.controlId ?? generatedId;
  const rootRef = useRef<HTMLDivElement>(null);
  const [behavior] = useState(createEditableBehavior);
  const [valueState, setValueState] = useState(defaultValue ?? "");
  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const [initialValue] = useState(valueProp);
  const [editState, setEditState] = useState(defaultEdit);
  const value = valueProp ?? valueState;
  const editing = edit ?? editState;
  const isDisabled = disabled ?? field?.disabled;
  const isReadOnly = readOnly ?? field?.readOnly;

  const setValue = (next: string) => {
    if (next === value) return;
    setValueState(next);
    onValueChange?.({ value: next });
  };
  const setEditing = (next: boolean) => {
    if (next === editing || (next && (isDisabled || isReadOnly))) return;
    setEditState(next);
    onEditChange?.({ edit: next });
  };
  const config: EditableConfig = {
    value,
    editing,
    submitMode,
    selectOnFocus,
    setValue,
    setEditing,
    onValueCommit,
    onValueRevert,
  };

  // 開始と終了のときだけ呼ぶ。入力のたびに呼ぶと、取り消しで戻す値が変わる
  const latest = useRef(config);
  useLayoutEffect(() => {
    latest.current = config;
  });
  useLayoutEffect(() => {
    if (rootRef.current) behavior.sync(rootRef.current, { ...latest.current, editing });
  }, [behavior, editing]);

  return (
    <EditableContext.Provider
      value={{
        ...config,
        inputId,
        labelId: field?.labelId ?? `${inputId}-label`,
        previewId: `${inputId}-preview`,
        activationMode,
        placeholder,
        maxLength,
        name,
        disabled: isDisabled,
        invalid,
        readOnly: isReadOnly,
        required,
        behavior,
        reset: () => setValue(defaultValue ?? initialValue ?? ""),
      }}
    >
      <div
        {...props}
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        }}
        onBlur={(event) => {
          onBlur?.(event);
          behavior.onFocusOut(event.nativeEvent, event.currentTarget, config);
        }}
        data-scope="editable"
        data-part="root"
      />
    </EditableContext.Provider>
  );
}

function Label({ onClick, ...props }: ComponentProps<"label">) {
  const { inputId, labelId, previewId, editing } = useEditable();
  return (
    <label
      id={labelId}
      htmlFor={inputId}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        // 入力欄が隠れている間は、代わりに表示のほうへ移す
        if (!editing && !event.defaultPrevented)
          document.getElementById(previewId)?.focus();
      }}
      data-scope="editable"
      data-part="label"
    />
  );
}

function Area(props: ComponentProps<"div">) {
  return <div {...props} data-scope="editable" data-part="area" />;
}

/** 編集していないときの表示。マウスのほか、Enter と Space でも編集を始められる */
function Preview({
  onFocus,
  onBlur,
  onClick,
  onDoubleClick,
  onKeyDown,
  ...props
}: Omit<ComponentProps<"span">, "children">) {
  const editable = useEditable();
  const { value, placeholder, editing, setEditing, behavior } = editable;
  const mode = editable.activationMode;
  const empty = value.trim() === "";
  const interactive = !editable.disabled && !editable.readOnly && mode !== "none";
  return (
    <span
      {...(interactive && {
        role: "button",
        tabIndex: 0,
        "aria-labelledby": `${editable.labelId} ${editable.previewId}`,
      })}
      aria-disabled={editable.disabled ? "true" : undefined}
      {...props}
      id={editable.previewId}
      hidden={editing}
      onFocus={(event) => {
        onFocus?.(event);
        if (mode === "focus" && !event.defaultPrevented)
          behavior.onPreviewFocus(editable);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        behavior.onPreviewBlur(event.currentTarget);
      }}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // 読み上げソフトが押したときの click は detail が 0 になる。ダブルクリックはできないので、ここで始める
        if (mode === "focus" || mode === "click" || (interactive && event.detail === 0))
          setEditing(true);
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (mode === "dblclick" && !event.defaultPrevented) setEditing(true);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!interactive || event.defaultPrevented) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        // 続けて入力欄に届いて、文字が入ったり確定したりしないようにする
        event.preventDefault();
        setEditing(true);
      }}
      data-placeholder-shown={empty ? "" : undefined}
      data-scope="editable"
      data-part="preview"
    >
      {empty ? placeholder : value}
    </span>
  );
}

type InputProps = Omit<
  ComponentProps<"input">,
  "value" | "defaultValue" | "readOnly"
> & { invalid?: boolean };

function Input({ onChange, onKeyDown, onInvalid, ...inputProps }: InputProps) {
  const editable = useEditable();
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps({
    ...inputProps,
    disabled: inputProps.disabled ?? editable.disabled,
    invalid: inputProps.invalid ?? editable.invalid,
    required: inputProps.required ?? editable.required,
  });
  const id = props.id ?? editable.inputId;
  useEffect(() => onFormReset(id, editable.reset));
  return (
    <input
      name={editable.name}
      placeholder={editable.placeholder}
      maxLength={editable.maxLength}
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      id={id}
      readOnly={editable.readOnly || undefined}
      hidden={!editable.editing}
      value={editable.value}
      onChange={(event) => {
        onChange?.(event);
        editable.setValue(event.currentTarget.value);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        editable.behavior.onInputKeyDown(event.nativeEvent, editable);
      }}
      onInvalid={(event) => {
        onInvalid?.(event);
        // 隠れたままだと、必須の欄が空で送信できない理由が分からない
        editable.setEditing(true);
      }}
      data-scope="editable"
      data-part="input"
    />
  );
}

function Control(props: ComponentProps<"div">) {
  return <div {...props} data-scope="editable" data-part="control" />;
}

type TriggerProps = ComponentProps<"button">;

function EditTrigger({ onClick, ...props }: TriggerProps) {
  const { editing, disabled, readOnly, setEditing } = useEditable();
  return (
    <button
      type="button"
      aria-label="Edit"
      disabled={disabled || readOnly}
      {...props}
      hidden={editing}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setEditing(true);
      }}
      data-scope="editable"
      data-part="edit-trigger"
    />
  );
}

function FinishTrigger({
  action,
  onClick,
  onMouseDown,
  ...props
}: TriggerProps & { action: "submit" | "cancel" }) {
  const editable = useEditable();
  return (
    <button
      type="button"
      aria-label={action === "submit" ? "Submit" : "Cancel"}
      {...props}
      hidden={!editable.editing}
      // 押したときに入力欄からフォーカスが外れると、ボタンより先に確定してしまう
      onMouseDown={(event) => {
        onMouseDown?.(event);
        event.preventDefault();
      }}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) editable.behavior[action](editable);
      }}
      data-scope="editable"
      data-part={`${action}-trigger`}
    />
  );
}

const SubmitTrigger = (props: TriggerProps) => (
  <FinishTrigger {...props} action="submit" />
);
const CancelTrigger = (props: TriggerProps) => (
  <FinishTrigger {...props} action="cancel" />
);

/** 編集中かどうかで表示を変える、外から編集を始める */
function Context({
  children,
}: {
  children: (context: {
    value: string;
    editing: boolean;
    edit: () => void;
    submit: () => void;
    cancel: () => void;
  }) => ReactNode;
}) {
  const editable = useEditable();
  const { value, editing, setEditing, behavior } = editable;
  return children({
    value,
    editing,
    edit: () => setEditing(true),
    submit: () => behavior.submit(editable),
    cancel: () => behavior.cancel(editable),
  });
}

export const Editable = {
  Root,
  Label,
  Area,
  Preview,
  Input,
  Control,
  EditTrigger,
  SubmitTrigger,
  CancelTrigger,
  Context,
};

import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, type ReadonlySignal } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import {
  afterUpdate,
  syncInput,
  useControllable,
  useElementRef,
  useInitial,
  useOnce,
  type ComponentProps,
  type MaybeSignal,
} from "../hono-jsx";
import { createEditableBehavior, type EditableConfig } from "./editable-behavior";
// 枠の見た目は単体の Input と同じなので、CSS を共有する
import "../input/input.css";
import "./editable.css";

// 見た目は editable.css、確定と取り消しとフォーカスの移動は editable-behavior.ts。
// 値と編集中かどうかを signal のまま属性に渡すので、入力しても部品は描き直されない
type EditableContextValue = {
  inputId: string;
  labelId: string;
  previewId: string;
  value: ReadonlySignal<string>;
  editing: ReadonlySignal<boolean>;
  setValue: (value: string) => void;
  setEditing: (editing: boolean) => void;
  /** editable-behavior.ts に渡す、今の値 */
  config: () => EditableConfig;
  behavior: ReturnType<typeof createEditableBehavior>;
  reset: () => void;
  activationMode: "focus" | "click" | "dblclick" | "none";
  placeholder?: string;
  maxLength?: number;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  required?: boolean;
};

const EditableContext = createContext<EditableContextValue | null>(null);

function useEditable() {
  const context = useContext(EditableContext);
  if (!context) throw new Error("Editable の部品は Editable.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> &
  Partial<
    Pick<
      EditableConfig,
      "onValueCommit" | "onValueRevert" | "submitMode" | "selectOnFocus"
    > &
      Pick<
        EditableContextValue,
        | "activationMode"
        | "placeholder"
        | "maxLength"
        | "name"
        | "disabled"
        | "invalid"
        | "readOnly"
        | "required"
      >
  > & {
    /** 値でも signal でもよい */
    value?: MaybeSignal<string | undefined>;
    defaultValue?: string;
    onValueChange?: (details: { value: string }) => void;
    /** 値でも signal でもよい */
    edit?: MaybeSignal<boolean | undefined>;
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
  onFocusOut,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const inputId = field?.controlId ?? generatedId;
  const behavior = useOnce(createEditableBehavior);
  const held = useOnce<{ root: HTMLDivElement | null }>(() => ({ root: null }));
  const rootRef = useElementRef<HTMLDivElement>(ref, (element) => {
    held.root = element;
    return () => {
      held.root = null;
    };
  });
  const isDisabled = disabled ?? field?.disabled;
  const isReadOnly = readOnly ?? field?.readOnly;

  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const initialValue = useInitial(valueProp);
  const [value, setValue] = useControllable(valueProp, defaultValue ?? "", (next) =>
    onValueChange?.({ value: next }),
  );
  const [editing, setEdit] = useControllable(edit, defaultEdit, (next) =>
    onEditChange?.({ edit: next }),
  );
  const setEditing = (next: boolean) => {
    if (!next || !(isDisabled || isReadOnly)) setEdit(next);
  };
  const config = (): EditableConfig => ({
    value: value.peek(),
    editing: editing.peek(),
    submitMode,
    selectOnFocus,
    setValue,
    setEditing,
    onValueCommit,
    onValueRevert,
  });

  // 開始と終了のときだけ呼ぶ。入力のたびに呼ぶと、取り消しで戻す値が変わる
  effect(() => {
    const isEditing = editing.value;
    return afterUpdate(() => {
      if (held.root) behavior.sync(held.root, { ...config(), editing: isEditing });
    });
  });

  return (
    <EditableContext.Provider
      value={{
        inputId,
        labelId: field?.labelId ?? `${inputId}-label`,
        previewId: `${inputId}-preview`,
        value,
        editing,
        setValue,
        setEditing,
        config,
        behavior,
        reset: () => setValue(defaultValue ?? initialValue ?? ""),
        activationMode,
        placeholder,
        maxLength,
        name,
        disabled: isDisabled,
        invalid,
        readOnly: isReadOnly,
        required,
      }}
    >
      <div
        {...props}
        ref={rootRef}
        // blur は親に伝わらない
        onFocusOut={(event: FocusEvent) => {
          onFocusOut?.(event);
          behavior.onFocusOut(event, event.currentTarget as HTMLElement, config());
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
      for={inputId}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        // 入力欄が隠れている間は、代わりに表示のほうへ移す
        if (!editing.peek() && !event.defaultPrevented)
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
  const interactive = !editable.disabled && !editable.readOnly && mode !== "none";
  const empty = computed(() => value.value.trim() === "");
  const text = computed(() => (empty.value ? placeholder : value.value));
  const placeholderShown = computed(() => (empty.value ? "" : undefined));
  return (
    <span
      {...(interactive && {
        role: "button",
        tabindex: 0,
        "aria-labelledby": `${editable.labelId} ${editable.previewId}`,
      })}
      aria-disabled={editable.disabled ? "true" : undefined}
      {...props}
      id={editable.previewId}
      hidden={editing}
      onFocus={(event: FocusEvent) => {
        onFocus?.(event);
        if (mode === "focus" && !event.defaultPrevented)
          behavior.onPreviewFocus(editable.config());
      }}
      onBlur={(event: FocusEvent) => {
        onBlur?.(event);
        behavior.onPreviewBlur(event.currentTarget as HTMLElement);
      }}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // 読み上げソフトが押したときの click は detail が 0 になる。ダブルクリックはできないので、ここで始める
        if (mode === "focus" || mode === "click" || (interactive && event.detail === 0))
          setEditing(true);
      }}
      onDoubleClick={(event: MouseEvent) => {
        onDoubleClick?.(event);
        if (mode === "dblclick" && !event.defaultPrevented) setEditing(true);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        if (!interactive || event.defaultPrevented) return;
        if (event.key !== "Enter" && event.key !== " ") return;
        // 続けて入力欄に届いて、文字が入ったり確定したりしないようにする
        event.preventDefault();
        setEditing(true);
      }}
      data-placeholder-shown={placeholderShown}
      data-scope="editable"
      data-part="preview"
    >
      {text}
    </span>
  );
}

type InputProps = Omit<ComponentProps<"input">, "value" | "readOnly"> & {
  invalid?: boolean;
};

function Input({ onChange, onKeyDown, onInvalid, ...inputProps }: InputProps) {
  const editable = useEditable();
  const { value, editing } = editable;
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
  const hidden = computed(() => !editing.value);
  const form = computed(() => ({ id, reset: editable.reset }));
  effect(() => onFormReset(form.value.id, form.value.reset));
  return (
    <input
      name={editable.name}
      placeholder={editable.placeholder}
      maxlength={editable.maxLength}
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      id={id}
      readOnly={editable.readOnly || undefined}
      hidden={hidden}
      value={value}
      onChange={(event: Event) => {
        onChange?.(event);
        const input = event.currentTarget as HTMLInputElement;
        editable.setValue(input.value);
        syncInput(input, value);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        editable.behavior.onInputKeyDown(event, editable.config());
      }}
      onInvalid={(event: Event) => {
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
      onClick={(event: MouseEvent) => {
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
  const { editing, behavior, config } = useEditable();
  const hidden = computed(() => !editing.value);
  return (
    <button
      type="button"
      aria-label={action === "submit" ? "Submit" : "Cancel"}
      {...props}
      hidden={hidden}
      // 押したときに入力欄からフォーカスが外れると、ボタンより先に確定してしまう
      onMouseDown={(event: MouseEvent) => {
        onMouseDown?.(event);
        event.preventDefault();
      }}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) behavior[action](config());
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

/** 編集中かどうかで表示を変える、外から編集を始める。value と editing は signal */
function Context({
  children,
}: {
  children: (context: {
    value: ReadonlySignal<string>;
    editing: ReadonlySignal<boolean>;
    edit: () => void;
    submit: () => void;
    cancel: () => void;
  }) => Child;
}) {
  const { value, editing, setEditing, behavior, config } = useEditable();
  return (
    <>
      {children({
        value,
        editing,
        edit: () => setEditing(true),
        submit: () => behavior.submit(config()),
        cancel: () => behavior.cancel(config()),
      })}
    </>
  );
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

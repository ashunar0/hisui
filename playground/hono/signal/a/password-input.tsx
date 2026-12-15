// A: Hono 5.0.3 のまま
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, signal, type ReadonlySignal } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "@/components/ui/field-context";
import "@/components/ui/input/input.css";
import "@/components/ui/password-input/password-input.css";
import { read, type MaybeSignal, type Props } from "../props";

type Look = {
  emphasis?: "outline" | "subtle";
  flushed?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  disabled?: boolean;
  invalid?: boolean;
};

type ContextValue = Look & {
  inputId?: string;
  isVisible: ReadonlySignal<boolean>;
  toggle: () => void;
};

const PasswordInputContext = createContext<ContextValue | null>(null);

function usePasswordInput() {
  const context = useContext(PasswordInputContext);
  if (!context)
    throw new Error("PasswordInput の部品は PasswordInput.Root の中に置く");
  return context;
}

type RootProps = Props<"div"> &
  Look & {
    /** 値でも signal でもよい */
    visible?: MaybeSignal<boolean | undefined>;
    defaultVisible?: boolean;
    onVisibilityChange?: (details: { visible: boolean }) => void;
  };

function Root({
  emphasis,
  flushed,
  size,
  disabled,
  invalid,
  visible,
  defaultVisible = false,
  onVisibilityChange,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const visibleState = signal(defaultVisible);
  const isVisible = computed(() => read(visible) ?? visibleState.value);
  return (
    <PasswordInputContext.Provider
      value={{
        emphasis,
        flushed,
        size,
        disabled: disabled ?? field?.disabled,
        invalid,
        inputId: field?.controlId ?? generatedId,
        isVisible,
        toggle: () => {
          const next = !isVisible.peek();
          visibleState.value = next;
          onVisibilityChange?.({ visible: next });
        },
      }}
    >
      <div {...props} data-scope="password-input" data-part="root" />
    </PasswordInputContext.Provider>
  );
}

function Label(props: Props<"label">) {
  return (
    <label
      for={usePasswordInput().inputId}
      {...props}
      data-scope="password-input"
      data-part="label"
    />
  );
}

function Control(props: Props<"div">) {
  return <div {...props} data-scope="password-input" data-part="control" />;
}

// disabled などは Field の値と合わせて計算するので、signal は受けない
type InputProps = {
  id?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
} & Omit<
  Props<"input">,
  "type" | "size" | "id" | "disabled" | "required" | "readonly"
>;

function Input(inputProps: InputProps) {
  const root = usePasswordInput();
  const fieldReadOnly = useContext(FieldContext)?.readOnly;
  const { invalid, readOnly, ...props } = useFieldControlProps({
    ...inputProps,
    disabled: inputProps.disabled ?? root.disabled,
    invalid: inputProps.invalid ?? root.invalid,
  });
  return (
    <input
      autocomplete="current-password"
      autocapitalize="off"
      // 型は真偽の値を求めるが、false を渡すとブラウザ側では属性ごと消える
      {...({ spellcheck: "false" } as object)}
      // 真偽の値をそのまま渡すと、ブラウザ側では "" になり、CSS の [aria-invalid="true"] に当たらない
      aria-invalid={invalid ? "true" : undefined}
      data-emphasis={root.emphasis}
      data-flushed={root.flushed ? "" : undefined}
      data-size={root.size}
      {...props}
      id={props.id ?? root.inputId}
      readonly={readOnly ?? fieldReadOnly}
      type={computed(() => (root.isVisible.value ? "text" : "password"))}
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
}: Props<"button">) {
  const { disabled, isVisible, toggle } = usePasswordInput();
  return (
    <button
      type="button"
      aria-label={computed(() =>
        isVisible.value ? "Hide password" : "Show password",
      )}
      disabled={disabled}
      {...props}
      // 押しても、入力欄のフォーカスと入力位置を保つ
      onMouseDown={(event: MouseEvent) => {
        onMouseDown?.(event);
        event.preventDefault();
      }}
      onClick={(event: MouseEvent) => {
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
}: Props<"span"> & { fallback?: Child }) {
  const { isVisible } = usePasswordInput();
  // 本体で .value を読むので、切り替えるたびに Indicator が描き直される
  const visible = isVisible.value;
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

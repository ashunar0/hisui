import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "../field-context";
import {
  useControllable,
  type ComponentProps,
  type MaybeSignal,
} from "../hono-jsx";
import type { InputProps } from "../input";
// 入力欄の見た目は単体の Input と同じなので、CSS を共有する
import "../input/input.css";
import "./password-input.css";

// 見た目は input.css と password-input.css が当てる。表示の切り替え（input の type の変更）だけ JS が要る
type Look = Pick<
  InputProps,
  "emphasis" | "flushed" | "size" | "disabled" | "invalid"
>;

type ContextValue = Look & {
  inputId?: string;
  visible: ReadonlySignal<boolean>;
  toggle: () => void;
};

const PasswordInputContext = createContext<ContextValue | null>(null);

function usePasswordInput() {
  const context = useContext(PasswordInputContext);
  if (!context)
    throw new Error("PasswordInput の部品は PasswordInput.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> &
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
  visible: visibleProp,
  defaultVisible = false,
  onVisibilityChange,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const [visible, setVisible] = useControllable(
    visibleProp,
    defaultVisible,
    (next) => onVisibilityChange?.({ visible: next }),
  );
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
        toggle: () => setVisible(!visible.peek()),
      }}
    >
      <div {...props} data-scope="password-input" data-part="root" />
    </PasswordInputContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  return (
    <label
      for={usePasswordInput().inputId}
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
  const root = usePasswordInput();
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
  // signal をそのまま属性に渡すと、切り替えても Input は描き直されず、属性だけが変わる
  const type = computed(() => (root.visible.value ? "text" : "password"));
  return (
    <input
      autocomplete="current-password"
      autocapitalize="off"
      // 型は真偽の値を求めるが、false を渡すとブラウザ側では属性ごと消える
      {...({ spellcheck: "false" } as object)}
      aria-invalid={invalid ? "true" : ariaInvalid}
      data-emphasis={root.emphasis}
      data-flushed={root.flushed ? "" : undefined}
      data-size={root.size}
      {...props}
      id={props.id ?? root.inputId}
      readOnly={(props.readOnly ?? fieldReadOnly) || undefined}
      type={type}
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
  const { disabled, visible, toggle } = usePasswordInput();
  const label = computed(() =>
    visible.value ? "Hide password" : "Show password",
  );
  return (
    <button
      type="button"
      aria-label={label}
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
}: ComponentProps<"span"> & { fallback?: Child }) {
  // 中身を出し分けるので、本体で .value を読む。切り替えるたびに Indicator だけが描き直される
  const visible = usePasswordInput().visible.value;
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

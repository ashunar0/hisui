import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, signal, type ReadonlySignal, type Signal } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import {
  useControllable,
  useElementRef,
  useInitial,
  useOnce,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import {
  afterPinInput,
  normalizeSelection,
  onPinInputKeyDown,
  onPinInputMouseDown,
  onPinInputPaste,
  sanitizePin,
  selectCell,
  type PinInputType,
} from "./pin-input-behavior";
import "./pin-input.css";

// 入力欄は 1 つだけ。透明にしてマスの上に重ね、入力した文字は Control がマスに描く。
// 見た目は pin-input.css、選択範囲の操作は pin-input-behavior.ts
type PinInputContextValue = {
  value: ReadonlySignal<string>;
  count: number;
  /** 全桁が入力されている */
  complete: ReadonlySignal<boolean>;
  setValue: (value: string) => void;
};

type InternalContextValue = PinInputContextValue & {
  inputId: string;
  type: PinInputType;
  mask: boolean;
  otp: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** 変換中の文字。確定するまで値に入れない */
  draft: Signal<string | null>;
  selection: Signal<readonly [start: number, end: number]>;
  /** フォームのリセットで、最初の値に戻す */
  reset: () => void;
};

const PinInputContext = createContext<InternalContextValue | null>(null);

function usePinInput() {
  const context = useContext(PinInputContext);
  if (!context) throw new Error("PinInput の部品は PinInput.Root の中に置く");
  return context;
}

type RootProps = ComponentProps<"div"> & {
  /** 桁数 */
  count: number;
  /** 値でも signal でもよい */
  value?: MaybeSignal<string | undefined>;
  defaultValue?: string;
  onValueChange?: (details: { value: string }) => void;
  /** 全桁が入力されたとき */
  onValueComplete?: (details: { value: string }) => void;
  /** 受け付ける文字。既定は numeric */
  type?: PinInputType;
  /** 入力した文字を伏せる */
  mask?: boolean;
  /** SMS などで届いた確認コードを、ブラウザに自動入力させる */
  otp?: boolean;
  disabled?: boolean;
  invalid?: boolean;
};

function Root({
  count,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueComplete,
  type = "numeric",
  mask = false,
  otp = false,
  disabled,
  invalid,
  ...props
}: RootProps) {
  const generatedId = useId();
  const field = useContext(FieldContext);
  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const initialValue = useInitial(valueProp);
  const [value, change] = useControllable(valueProp, defaultValue ?? "", (next) =>
    onValueChange?.({ value: next }),
  );
  const complete = computed(() => value.value.length === count);
  const draft = signal<string | null>(null);
  const selection = signal<readonly [number, number]>([0, 0]);
  const setValue = (text: string) => {
    const next = sanitizePin(text, type, count);
    if (next === value.peek()) return;
    change(next);
    if (next.length === count) onValueComplete?.({ value: next });
  };
  // 全桁の値に戻っても、利用者が入力し終えたわけではないので onValueComplete は呼ばない
  const reset = () => {
    draft.value = null;
    const next = defaultValue ?? initialValue ?? "";
    selection.value = [next.length, next.length];
    change(next);
  };
  return (
    <PinInputContext.Provider
      value={{
        inputId: field?.controlId ?? generatedId,
        value,
        count,
        complete,
        setValue,
        type,
        mask,
        otp,
        disabled,
        invalid,
        draft,
        selection,
        reset,
      }}
    >
      <div {...props} data-scope="pin-input" data-part="root" />
    </PinInputContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  return (
    <label
      for={usePinInput().inputId}
      {...props}
      data-scope="pin-input"
      data-part="label"
    />
  );
}

/** Input とマスを重ねる箱。マスは count の数だけ自動で描く */
function Control({ children, ...props }: ComponentProps<"div">) {
  const { value, draft, count, complete, mask, selection } = usePinInput();
  const text = draft.value ?? value.value;
  // 外から値を短くされても、選択範囲は次に操作するまで古いまま残る
  const start = Math.min(selection.value[0], text.length, count - 1);
  const end = Math.max(selection.value[1], start + 1);
  return (
    <div
      {...props}
      data-complete={complete.value ? "" : undefined}
      data-scope="pin-input"
      data-part="control"
    >
      {children}
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          data-active={index >= start && index < end ? "" : undefined}
          data-scope="pin-input"
          data-part="cell"
        >
          {mask && text[index] ? "•" : text[index]}
        </span>
      ))}
    </div>
  );
}

// 値、桁数、文字の種類は Root で受ける
type InputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "maxlength" | "placeholder"
>;

function Input({
  onBeforeInput,
  onChange,
  onCompositionEnd,
  onFocusIn,
  onKeyDown,
  onKeyUp,
  onMouseDown,
  onPaste,
  ref,
  ...inputProps
}: InputProps) {
  const root = usePinInput();
  const { value, count, type, draft, setValue } = root;
  const fieldReadOnly = useContext(FieldContext)?.readOnly;
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps({
    ...inputProps,
    disabled: inputProps.disabled ?? root.disabled,
    invalid: root.invalid,
  });
  const syncSelection = (input: HTMLInputElement) => {
    root.selection.value = [input.selectionStart ?? 0, input.selectionEnd ?? 0];
  };
  const text = computed(() => draft.value ?? value.value);

  const latest = computed(() => ({
    id: props.id ?? root.inputId,
    count,
    reset: root.reset,
  }));
  const { id } = latest.value;
  effect(() => onFormReset(latest.value.id, () => latest.peek().reset()));
  const composing = useOnce(() => ({ current: false }));
  // ブラウザの select イベントは、カーソルが動いただけでは起きない
  const inputRef = useElementRef(ref, (input: HTMLInputElement) => {
    const onSelectionChange = () => {
      if (document.activeElement !== input) return;
      // 変換中に選択範囲を変えると、変換が壊れる
      if (!composing.current) normalizeSelection(input, latest.peek().count);
      syncSelection(input);
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", onSelectionChange);
  });
  return (
    <input
      inputmode={type === "numeric" ? "numeric" : "text"}
      autocomplete={root.otp ? "one-time-code" : "off"}
      autocapitalize="off"
      // 型は真偽の値を求めるが、false を渡すとブラウザ側では属性ごと消える
      {...({ spellcheck: "false" } as object)}
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      ref={inputRef}
      id={id}
      readOnly={(props.readOnly ?? fieldReadOnly) || undefined}
      type={root.mask ? "password" : "text"}
      value={text}
      onBeforeInput={(event: InputEvent) => {
        onBeforeInput?.(event);
        // 受け付けない文字で、選択中の文字を消さないようにする。Enter（改行）は、フォームの送信のために通す
        const { data, isComposing } = event;
        if (!isComposing && draft.peek() === null && data && !/[\r\n]/.test(data))
          if (!sanitizePin(data, type, count)) event.preventDefault();
      }}
      onChange={(event: Event) => {
        onChange?.(event);
        const input = event.currentTarget as HTMLInputElement;
        const { isComposing } = event as InputEvent;
        composing.current = isComposing;
        // 変換中に値を書き換えると、変換が壊れる。受け付ける文字だけなら、確定を待たずに入れる（Android は数字でも変換中になる）
        if (isComposing && sanitizePin(input.value, type, count) !== input.value) {
          draft.value = input.value;
        } else {
          draft.value = null;
          setValue(input.value);
          if (!isComposing) afterPinInput(event, input, count);
        }
        syncSelection(input);
        // 断られたり、受け付けない文字を除いて同じ値になったりすると、signal が変わらず入力欄に残る
        queueMicrotask(() => {
          if (input.value !== text.peek()) input.value = text.peek();
        });
      }}
      onCompositionEnd={(event: CompositionEvent) => {
        onCompositionEnd?.(event);
        composing.current = false;
        draft.value = null;
        setValue((event.currentTarget as HTMLInputElement).value);
      }}
      // WebKit は focus のあとで選択範囲を戻すので、focusin で選ぶ
      onFocusIn={(event: FocusEvent) => {
        onFocusIn?.(event);
        const input = event.currentTarget as HTMLInputElement;
        // Tab で入ると全体が選択され、続きを入力すると消えてしまうので、次に入力するマスに移す
        selectCell(input, count, count);
        syncSelection(input);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        const input = event.currentTarget as HTMLInputElement;
        onPinInputKeyDown(event, input, count);
        syncSelection(input);
      }}
      onKeyUp={(event: KeyboardEvent) => {
        onKeyUp?.(event);
        const input = event.currentTarget as HTMLInputElement;
        // Safari は Tab で入ると、focusin のあとで全体を選択するので、もう一度移す
        if (event.key === "Tab") selectCell(input, count, count);
        syncSelection(input);
      }}
      onMouseDown={(event: MouseEvent) => {
        onMouseDown?.(event);
        if (draft.peek() !== null) return;
        const input = event.currentTarget as HTMLInputElement;
        onPinInputMouseDown(event, input, count);
        syncSelection(input);
      }}
      onPaste={(event: ClipboardEvent) => {
        onPaste?.(event);
        onPinInputPaste(
          event,
          event.currentTarget as HTMLInputElement,
          type,
          count,
        );
      }}
      data-scope="pin-input"
      data-part="input"
    />
  );
}

/** 値と、全桁が入力されたかを読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<PinInputContextValue>) => Child;
}) {
  const { value, count, complete, setValue } = usePinInput();
  return <>{children(useValues({ value, count, complete, setValue }))}</>;
}

export const PinInput = { Root, Label, Control, Input, Context };

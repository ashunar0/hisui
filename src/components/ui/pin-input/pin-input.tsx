"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentProps,
  type CompositionEvent,
  type FocusEvent,
  type InputEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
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
  value: string;
  count: number;
  /** 全桁が入力されている */
  complete: boolean;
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
  draft: string | null;
  setDraft: (draft: string | null) => void;
  selection: readonly [start: number, end: number];
  setSelection: (selection: readonly [start: number, end: number]) => void;
  /** フォームのリセットで、最初の値に戻す */
  reset: () => void;
};

const PinInputContext = createContext<InternalContextValue | null>(null);

function usePinInput() {
  const context = useContext(PinInputContext);
  if (!context) throw new Error("PinInput の部品は PinInput.Root の中に置く");
  return context;
}

type RootProps = Omit<ComponentProps<"div">, "defaultValue"> & {
  /** 桁数 */
  count: number;
  value?: string;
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
  const [valueState, setValueState] = useState(defaultValue ?? "");
  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const [initialValue] = useState(valueProp);
  const [draft, setDraft] = useState<string | null>(null);
  const [selection, setSelection] = useState<readonly [number, number]>([0, 0]);
  const value = valueProp ?? valueState;
  const setValue = (text: string) => {
    const next = sanitizePin(text, type, count);
    if (next === value) return;
    setValueState(next);
    onValueChange?.({ value: next });
    if (next.length === count) onValueComplete?.({ value: next });
  };
  // 全桁の値に戻っても、利用者が入力し終えたわけではないので onValueComplete は呼ばない
  const reset = () => {
    setDraft(null);
    const next = defaultValue ?? initialValue ?? "";
    setSelection([next.length, next.length]);
    if (next === value) return;
    setValueState(next);
    onValueChange?.({ value: next });
  };
  return (
    <PinInputContext.Provider
      value={{
        inputId: field?.controlId ?? generatedId,
        value,
        count,
        complete: value.length === count,
        setValue,
        type,
        mask,
        otp,
        disabled,
        invalid,
        draft,
        setDraft,
        selection,
        setSelection,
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
      htmlFor={usePinInput().inputId}
      {...props}
      data-scope="pin-input"
      data-part="label"
    />
  );
}

/** Input とマスを重ねる箱。マスは count の数だけ自動で描く */
function Control({ children, ...props }: ComponentProps<"div">) {
  const { value, draft, count, complete, mask, selection } = usePinInput();
  const text = draft ?? value;
  // 外から値を短くされても、選択範囲は次に操作するまで古いまま残る
  const start = Math.min(selection[0], text.length, count - 1);
  const end = Math.max(selection[1], start + 1);
  return (
    <div
      {...props}
      data-complete={complete ? "" : undefined}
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
  "type" | "value" | "defaultValue" | "maxLength" | "placeholder"
>;

function Input({
  onBeforeInput,
  onChange,
  onCompositionEnd,
  onFocus,
  onKeyDown,
  onKeyUp,
  onMouseDown,
  onPaste,
  onSelect,
  ...inputProps
}: InputProps) {
  const root = usePinInput();
  const { count, type, draft, setDraft, setValue } = root;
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
  const syncSelection = (input: HTMLInputElement) =>
    root.setSelection([input.selectionStart ?? 0, input.selectionEnd ?? 0]);
  const id = props.id ?? root.inputId;
  useEffect(() => onFormReset(id, root.reset));
  return (
    <input
      inputMode={type === "numeric" ? "numeric" : "text"}
      autoComplete={root.otp ? "one-time-code" : "off"}
      autoCapitalize="off"
      spellCheck="false"
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      id={id}
      readOnly={(props.readOnly ?? fieldReadOnly) || undefined}
      type={root.mask ? "password" : "text"}
      value={draft ?? root.value}
      onBeforeInput={(event: InputEvent<HTMLInputElement>) => {
        onBeforeInput?.(event);
        // 受け付けない文字で、選択中の文字を消さないようにする。Enter（改行）は、フォームの送信のために通す
        const { data } = event;
        if (draft === null && data && !/[\r\n]/.test(data))
          if (!sanitizePin(data, type, count)) event.preventDefault();
      }}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        const input = event.currentTarget;
        const { isComposing } = event.nativeEvent as globalThis.InputEvent;
        // 変換中に値を書き換えると、変換が壊れる。受け付ける文字だけなら、確定を待たずに入れる（Android は数字でも変換中になる）
        if (isComposing && sanitizePin(input.value, type, count) !== input.value) {
          setDraft(input.value);
        } else {
          setDraft(null);
          setValue(input.value);
          if (!isComposing) afterPinInput(event.nativeEvent, input, count);
        }
        syncSelection(input);
      }}
      onCompositionEnd={(event: CompositionEvent<HTMLInputElement>) => {
        onCompositionEnd?.(event);
        setDraft(null);
        setValue(event.currentTarget.value);
      }}
      onFocus={(event: FocusEvent<HTMLInputElement>) => {
        onFocus?.(event);
        // Tab で入ると全体が選択され、続きを入力すると消えてしまうので、次に入力するマスに移す
        selectCell(event.currentTarget, count, count);
        syncSelection(event.currentTarget);
      }}
      onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        onPinInputKeyDown(event.nativeEvent, event.currentTarget, count);
        syncSelection(event.currentTarget);
      }}
      onKeyUp={(event: KeyboardEvent<HTMLInputElement>) => {
        onKeyUp?.(event);
        // Safari は focus イベントのあとで全体を選択するので、もう一度移す
        if (event.key === "Tab") selectCell(event.currentTarget, count, count);
        syncSelection(event.currentTarget);
      }}
      onMouseDown={(event: MouseEvent<HTMLInputElement>) => {
        onMouseDown?.(event);
        if (draft !== null) return;
        onPinInputMouseDown(event.nativeEvent, event.currentTarget, count);
        syncSelection(event.currentTarget);
      }}
      onPaste={(event: ClipboardEvent<HTMLInputElement>) => {
        onPaste?.(event);
        onPinInputPaste(event.nativeEvent, event.currentTarget, type, count);
      }}
      onSelect={(event: SyntheticEvent<HTMLInputElement>) => {
        onSelect?.(event);
        if (draft === null) normalizeSelection(event.currentTarget, count);
        syncSelection(event.currentTarget);
      }}
      data-scope="pin-input"
      data-part="input"
    />
  );
}

/** 値と、全桁が入力されたかを読む */
function Context({
  children,
}: {
  children: (context: PinInputContextValue) => ReactNode;
}) {
  const { value, count, complete, setValue } = usePinInput();
  return children({ value, count, complete, setValue });
}

export const PinInput = { Root, Label, Control, Input, Context };

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useState,
  type ComponentProps,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import {
  canStep,
  commitNumber,
  createPressRepeat,
  onNumberInput,
  onNumberKeyDown,
  stepValue,
  toNumber,
  type NumberInputConfig,
} from "./number-input-behavior";
// 枠の見た目は単体の Input と同じなので、CSS を共有する
import "../input/input.css";
import "./number-input.css";

// type="text" で作る。type="number" は、Chrome ではホイールで値が変わり、Firefox では "1,234" を貼ると空になる。
// 見た目は number-input.css、入力と増減は number-input-behavior.ts。ここは、値を持つことと HTML を出すことだけをする
type NumberInputContextValue = NumberInputConfig & {
  inputId: string;
  reset: () => void;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  required?: boolean;
};

const NumberInputContext = createContext<NumberInputContextValue | null>(null);

function useNumberInput() {
  const context = useContext(NumberInputContext);
  if (!context) throw new Error("NumberInput の部品は NumberInput.Root の中に置く");
  return context;
}

type RootProps = Omit<ComponentProps<"div">, "defaultValue"> &
  Partial<
    Pick<
      NumberInputContextValue,
      | "value"
      | "min"
      | "max"
      | "step"
      | "name"
      | "disabled"
      | "invalid"
      | "readOnly"
      | "required"
    >
  > & {
    defaultValue?: string;
    onValueChange?: (details: { value: string; valueAsNumber: number }) => void;
  };

function Root({
  value: valueProp,
  defaultValue,
  onValueChange,
  min,
  max,
  step = 1,
  name,
  disabled,
  invalid,
  readOnly,
  required,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const [valueState, setValueState] = useState(defaultValue ?? "");
  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const [initialValue] = useState(valueProp);
  const value = valueProp ?? valueState;
  const setValue = (next: string) => {
    if (next === value) return;
    setValueState(next);
    onValueChange?.({ value: next, valueAsNumber: toNumber(next) });
  };
  return (
    <NumberInputContext.Provider
      value={{
        inputId: field?.controlId ?? generatedId,
        value,
        setValue,
        reset: () => setValue(defaultValue ?? initialValue ?? ""),
        min,
        max,
        step,
        name,
        disabled: disabled ?? field?.disabled,
        invalid,
        readOnly: readOnly ?? field?.readOnly,
        required,
      }}
    >
      <div {...props} data-scope="number-input" data-part="root" />
    </NumberInputContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  return (
    <label
      htmlFor={useNumberInput().inputId}
      {...props}
      data-scope="number-input"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<"div">) {
  return <div {...props} data-scope="number-input" data-part="control" />;
}

type InputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "min" | "max" | "step"
> & { invalid?: boolean };

function Input({
  onChange,
  onCompositionEnd,
  onKeyDown,
  onBlur,
  ...inputProps
}: InputProps) {
  const root = useNumberInput();
  const {
    invalid,
    "aria-invalid": ariaInvalid,
    ...props
  } = useFieldControlProps({
    ...inputProps,
    disabled: inputProps.disabled ?? root.disabled,
    invalid: inputProps.invalid ?? root.invalid,
    required: inputProps.required ?? root.required,
  });
  const id = props.id ?? root.inputId;
  const readOnly = props.readOnly ?? root.readOnly;
  const number = toNumber(root.value);
  useEffect(() => onFormReset(id, root.reset));
  return (
    <input
      name={root.name}
      inputMode="decimal"
      autoComplete="off"
      autoCorrect="off"
      spellCheck="false"
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      id={id}
      type="text"
      role="spinbutton"
      aria-valuemin={root.min}
      aria-valuemax={root.max}
      aria-valuenow={Number.isNaN(number) ? undefined : number}
      readOnly={readOnly || undefined}
      value={root.value}
      onChange={(event) => {
        onChange?.(event);
        onNumberInput(event.nativeEvent, event.currentTarget, root);
      }}
      onCompositionEnd={(event) => {
        onCompositionEnd?.(event);
        onNumberInput(event.nativeEvent, event.currentTarget, root);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!readOnly)
          onNumberKeyDown(event.nativeEvent, event.currentTarget, root);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        if (!readOnly) commitNumber(event.currentTarget, root);
      }}
      data-scope="number-input"
      data-part="input"
    />
  );
}

type TriggerProps = ComponentProps<"button">;

function StepTrigger({
  direction,
  onClick,
  onMouseDown,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: TriggerProps & { direction: 1 | -1 }) {
  const root = useNumberInput();
  const [press] = useState(createPressRepeat);
  useEffect(() => press.stop, [press]);
  const stop =
    (handler: TriggerProps["onPointerUp"]) =>
    (event: PointerEvent<HTMLButtonElement>) => {
      handler?.(event);
      press.stop();
    };
  return (
    <button
      type="button"
      aria-label={direction > 0 ? "Increase value" : "Decrease value"}
      aria-controls={root.inputId}
      // 入力欄の ↑ ↓ で同じことができるので、Tab では止まらない
      tabIndex={-1}
      disabled={
        root.disabled ||
        root.readOnly ||
        !canStep(root.value, direction, root)
      }
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented) return;
        press.start(event.nativeEvent, event.currentTarget);
        // 続けて入力できるようにする。タッチでは、画面のキーボードが出てしまうので移さない
        if (event.pointerType !== "touch")
          document.getElementById(root.inputId)?.focus({ preventScroll: true });
      }}
      onPointerUp={stop(onPointerUp)}
      onPointerLeave={stop(onPointerLeave)}
      onPointerCancel={stop(onPointerCancel)}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        // 入力欄のフォーカスを保つ
        event.preventDefault();
      }}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || press.isRelease(event.nativeEvent)) return;
        stepValue(direction, root);
      }}
      data-scope="number-input"
      data-part={direction > 0 ? "increment-trigger" : "decrement-trigger"}
    />
  );
}

const IncrementTrigger = (props: TriggerProps) => (
  <StepTrigger {...props} direction={1} />
);
const DecrementTrigger = (props: TriggerProps) => (
  <StepTrigger {...props} direction={-1} />
);

/** 上下に並べた増減のボタン。アイコンは CSS が描く。読み上げの文を変えるときは、中に IncrementTrigger と DecrementTrigger を置く */
function Stepper({ children, ...props }: ComponentProps<"div">) {
  return (
    <div {...props} data-scope="number-input" data-part="stepper">
      {children ?? (
        <>
          <IncrementTrigger />
          <DecrementTrigger />
        </>
      )}
    </div>
  );
}

function ValueText({ children, ...props }: ComponentProps<"span">) {
  const { value } = useNumberInput();
  return (
    <span {...props} data-scope="number-input" data-part="value-text">
      {children ?? value}
    </span>
  );
}

/** 値を読む、外から変える */
function Context({
  children,
}: {
  children: (context: {
    value: string;
    valueAsNumber: number;
    setValue: (value: string) => void;
  }) => ReactNode;
}) {
  const { value, setValue } = useNumberInput();
  return children({ value, valueAsNumber: toNumber(value), setValue });
}

export const NumberInput = {
  Root,
  Label,
  Control,
  Input,
  IncrementTrigger,
  DecrementTrigger,
  Stepper,
  ValueText,
  Context,
};

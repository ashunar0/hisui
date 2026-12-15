import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, type ReadonlySignal } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import {
  syncInput,
  useControllable,
  useInitial,
  useOnce,
  type ComponentProps,
  type MaybeSignal,
} from "../hono-jsx";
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
// 見た目は number-input.css、入力と増減は number-input-behavior.ts。
// 値を signal のまま属性に渡すので、値が変わっても部品は描き直されない
type NumberInputContextValue = Pick<NumberInputConfig, "min" | "max"> & {
  inputId: string;
  value: ReadonlySignal<string>;
  setValue: (value: string) => void;
  /** number-input-behavior.ts に渡す、今の値 */
  config: () => NumberInputConfig;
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

type RootProps = ComponentProps<"div"> &
  Partial<
    Pick<
      NumberInputContextValue,
      "min" | "max" | "name" | "disabled" | "invalid" | "readOnly" | "required"
    >
  > & {
    /** 値でも signal でもよい */
    value?: MaybeSignal<string | undefined>;
    defaultValue?: string;
    step?: number;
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
  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const initialValue = useInitial(valueProp);
  const [value, setValue] = useControllable(valueProp, defaultValue ?? "", (next) =>
    onValueChange?.({ value: next, valueAsNumber: toNumber(next) }),
  );
  return (
    <NumberInputContext.Provider
      value={{
        inputId: field?.controlId ?? generatedId,
        value,
        setValue,
        config: () => ({ value: value.peek(), min, max, step, setValue }),
        reset: () => setValue(defaultValue ?? initialValue ?? ""),
        min,
        max,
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
      for={useNumberInput().inputId}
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
  "type" | "value" | "min" | "max" | "step"
> & { invalid?: boolean };

function Input({
  onChange,
  onCompositionEnd,
  onKeyDown,
  onBlur,
  ...inputProps
}: InputProps) {
  const root = useNumberInput();
  const { value, config } = root;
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
  const valueNow = computed(() => {
    const number = toNumber(value.value);
    return Number.isNaN(number) ? undefined : number;
  });
  const form = computed(() => ({ id, reset: root.reset }));
  effect(() => onFormReset(form.value.id, form.value.reset));
  const onInput = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    onNumberInput(event, input, config());
    syncInput(input, value);
  };
  return (
    <input
      name={root.name}
      inputmode="decimal"
      autocomplete="off"
      // 型は真偽の値を求めるが、false を渡すとブラウザ側では属性ごと消える
      {...({ autocorrect: "off", spellcheck: "false" } as object)}
      aria-invalid={invalid ? "true" : ariaInvalid}
      {...props}
      id={id}
      type="text"
      role="spinbutton"
      aria-valuemin={root.min}
      aria-valuemax={root.max}
      aria-valuenow={valueNow}
      readOnly={readOnly || undefined}
      value={value}
      onChange={(event: Event) => {
        onChange?.(event);
        onInput(event);
      }}
      onCompositionEnd={(event: CompositionEvent) => {
        onCompositionEnd?.(event);
        onInput(event);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        if (!readOnly)
          onNumberKeyDown(event, event.currentTarget as HTMLInputElement, config());
      }}
      onBlur={(event: FocusEvent) => {
        onBlur?.(event);
        if (!readOnly)
          commitNumber(event.currentTarget as HTMLInputElement, config());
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
  const press = useOnce(createPressRepeat);
  effect(() => press.stop);
  const disabled = computed(
    () =>
      root.disabled ||
      root.readOnly ||
      !canStep(root.value.value, direction, root),
  );
  const stop = (handler: TriggerProps["onPointerUp"]) => (event: PointerEvent) => {
    handler?.(event);
    press.stop();
  };
  return (
    <button
      type="button"
      aria-label={direction > 0 ? "Increase value" : "Decrease value"}
      aria-controls={root.inputId}
      // 入力欄の ↑ ↓ で同じことができるので、Tab では止まらない
      tabindex={-1}
      disabled={disabled}
      {...props}
      onPointerDown={(event: PointerEvent) => {
        onPointerDown?.(event);
        if (event.defaultPrevented) return;
        press.start(event, event.currentTarget as HTMLButtonElement);
        // 続けて入力できるようにする。タッチでは、画面のキーボードが出てしまうので移さない
        if (event.pointerType !== "touch")
          document.getElementById(root.inputId)?.focus({ preventScroll: true });
      }}
      onPointerUp={stop(onPointerUp)}
      onPointerLeave={stop(onPointerLeave)}
      onPointerCancel={stop(onPointerCancel)}
      onMouseDown={(event: MouseEvent) => {
        onMouseDown?.(event);
        // 入力欄のフォーカスを保つ
        event.preventDefault();
      }}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented || press.isRelease(event)) return;
        stepValue(direction, root.config());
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

/** 上下に並べた増減のボタン。アイコンは CSS が描く */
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

/** 値を読む、外から変える。value と valueAsNumber は signal */
function Context({
  children,
}: {
  children: (context: {
    value: ReadonlySignal<string>;
    valueAsNumber: ReadonlySignal<number>;
    setValue: (value: string) => void;
  }) => Child;
}) {
  const { value, setValue } = useNumberInput();
  const valueAsNumber = computed(() => toNumber(value.value));
  return <>{children({ value, valueAsNumber, setValue })}</>;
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

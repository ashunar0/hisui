import {
  createContext,
  useContext,
  useId,
  type Child,
  type CSSProperties,
} from "hono/jsx";
import { computed, effect, type ReadonlySignal } from "hono/jsx/signal";
import { FieldContext, useFieldControlProps } from "../field-context";
import { onFormReset } from "../field-context/form-reset";
import {
  afterUpdate,
  read,
  syncInput,
  useControllable,
  useInitial,
  useOnce,
  useValues,
  type ComponentProps,
  type MaybeSignal,
} from "../hono-jsx";
import {
  hitRatios,
  markerState,
  moveThumb,
  onDragEnd,
  rangeRatios,
  toRatio,
  type SliderConfig,
} from "./slider-behavior";
import "./slider.css";

// 操作と読み上げは、Control いっぱいに重ねた透明な <input type="range"> が受け持つ。つまみ 1 つにつき 1 つ置く。
// 値から決まる属性、style、文字には signal を渡すので、ドラッグしている間、部品は描き直されない
type Origin = "start" | "center" | "end";

type SliderContextValue = SliderConfig & {
  id: string;
  labelId: string;
  values: ReadonlySignal<number[]>;
  origin: Origin;
  orientation: "horizontal" | "vertical";
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  setValues: (values: number[]) => void;
  reset: () => void;
  onValueChangeEnd?: (details: { value: number[] }) => void;
};

const SliderContext = createContext<SliderContextValue | null>(null);
const ThumbContext = createContext(0);

function useSlider() {
  const context = useContext(SliderContext);
  if (!context) throw new Error("Slider の部品は Slider.Root の中に置く");
  return context;
}

const isSame = (a: number[], b: number[]) => a.every((value, i) => value === b[i]);

// CSS に渡す位置。Hono JSX は数値に px を付けるので、文字列にする
const vars = (values: Record<`--hs-slider-${string}`, number>) =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [name, String(value)]),
  ) as CSSProperties;

type RootProps = ComponentProps<"div"> &
  Partial<
    Pick<
      SliderContextValue,
      | "min"
      | "max"
      | "step"
      | "minStepsBetweenThumbs"
      | "origin"
      | "orientation"
      | "name"
      | "disabled"
      | "invalid"
      | "readOnly"
      | "onValueChangeEnd"
    >
  > & {
    /** 値でも signal でもよい。signal なら、ドラッグしている間も利用側は描き直されない */
    value?: MaybeSignal<number[] | undefined>;
    defaultValue?: number[];
    onValueChange?: (details: { value: number[] }) => void;
  };

function Root({
  value,
  defaultValue,
  onValueChange,
  onValueChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  origin = "start",
  orientation = "horizontal",
  name,
  disabled,
  invalid,
  readOnly,
  ...props
}: RootProps) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  // 制御しているときは defaultValue が無いので、最初に渡された値に戻す
  const initialValue = useInitial(value);
  const [values, set] = useControllable(value, defaultValue ?? [0], (next) =>
    onValueChange?.({ value: next }),
  );
  const setValues = (next: number[]) => {
    if (!isSame(next, values.peek())) set(next);
  };
  return (
    <SliderContext.Provider
      value={{
        id: generatedId,
        labelId: field?.labelId ?? `${generatedId}-label`,
        values,
        setValues,
        reset: () => setValues(defaultValue ?? initialValue ?? [0]),
        onValueChangeEnd,
        min,
        max,
        step,
        minStepsBetweenThumbs,
        origin,
        orientation,
        name,
        disabled,
        invalid,
        readOnly: readOnly ?? field?.readOnly,
      }}
    >
      <div
        data-orientation={orientation}
        {...props}
        data-scope="slider"
        data-part="root"
      />
    </SliderContext.Provider>
  );
}

function Label(props: ComponentProps<"label">) {
  const { id, labelId } = useSlider();
  const field = useContext(FieldContext);
  return (
    <label
      id={labelId}
      for={field?.controlId ?? `${id}-0`}
      {...props}
      data-scope="slider"
      data-part="label"
    />
  );
}

function ValueText({ children, ...props }: ComponentProps<"span">) {
  const { values } = useSlider();
  const text = computed(() => values.value.join(", "));
  return (
    <span {...props} data-scope="slider" data-part="value-text">
      {children ?? text}
    </span>
  );
}

function Control(props: ComponentProps<"div">) {
  return (
    <div
      data-orientation={useSlider().orientation}
      {...props}
      data-scope="slider"
      data-part="control"
    />
  );
}

function Track(props: ComponentProps<"div">) {
  return <div {...props} data-scope="slider" data-part="track" />;
}

function Range({ style, ...props }: ComponentProps<"div">) {
  const slider = useSlider();
  const rangeStyle = computed(() => {
    const [start, end] = rangeRatios(slider.values.value, slider.origin, slider);
    return {
      ...vars({ "--hs-slider-start": start, "--hs-slider-end": end }),
      ...style,
    };
  });
  return (
    <div {...props} style={rangeStyle} data-scope="slider" data-part="range" />
  );
}

type ThumbProps = ComponentProps<"div"> &
  Pick<
    ComponentProps<"input">,
    "name" | "aria-label" | "aria-labelledby" | "aria-valuetext"
  > & { index?: number };

/** つまみ。name と、名前や値の読み上げの aria-* は、重ねてある input に渡す */
function Thumb({
  index = 0,
  name,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-valuetext": ariaValueText,
  style,
  children,
  ...props
}: ThumbProps) {
  const slider = useSlider();
  const { values, setValues } = slider;
  const field = useContext(FieldContext);
  // required は、いつも値がある range には無い属性なので渡さない
  const control = useFieldControlProps<
    Pick<
      ComponentProps<"input">,
      "id" | "disabled" | "aria-label" | "aria-labelledby" | "aria-describedby"
    > & { id: string; invalid?: boolean }
  >({
    id: index === 0 && field?.controlId ? field.controlId : `${slider.id}-${index}`,
    disabled: slider.disabled,
    invalid: slider.invalid,
    "aria-label": ariaLabel,
    // Label の for が指すのは 1 つ目だけなので、2 つ目からは id で結び付ける
    "aria-labelledby":
      ariaLabelledby ?? (index > 0 && !ariaLabel ? slider.labelId : undefined),
  });
  const { id } = control;

  const value = computed(() => values.value[index]);
  const inputName = computed(
    () =>
      read(name) ??
      (slider.name && values.value.length > 1 ? `${slider.name}[]` : slider.name),
  );
  const inputStyle = computed(() => {
    if (values.value.length < 2) return undefined;
    const { from, to } = hitRatios(values.value, index, slider);
    return vars({ "--hs-slider-from": from, "--hs-slider-to": to });
  });
  const thumbStyle = computed(() => ({
    ...vars({ "--hs-slider-position": toRatio(value.value, slider) }),
    ...style,
  }));

  const drag = useOnce(() => ({ active: false }));
  const latest = computed(() => ({ id, slider }));
  // 利用側が変更を断ったときは呼ばない
  const finish = (before: number[]) => {
    const now = values.peek();
    if (!isSame(now, before))
      latest.peek().slider.onValueChangeEnd?.({ value: now });
  };
  effect(() => {
    const { id, slider } = latest.value;
    return index === 0 ? onFormReset(id, slider.reset) : undefined;
  });
  // min と max を変えると、ブラウザが input の値だけを範囲に収めるので、描き直したあとに合わせる
  effect(() => {
    const { id } = latest.value;
    return afterUpdate(() => {
      const input = document.getElementById(id) as HTMLInputElement | null;
      if (input) syncInput(input, value);
    });
  });

  return (
    <ThumbContext.Provider value={index}>
      <input
        name={inputName}
        id={id}
        disabled={control.disabled}
        aria-label={control["aria-label"]}
        aria-labelledby={control["aria-labelledby"]}
        aria-describedby={control["aria-describedby"]}
        aria-invalid={control.invalid ? "true" : undefined}
        aria-readonly={slider.readOnly ? "true" : undefined}
        aria-valuetext={ariaValueText}
        type="range"
        // 付けないと、Safari の既定の設定では Tab で止まらず、押してもフォーカスが当たらない
        tabindex={0}
        min={slider.min}
        max={slider.max}
        step={slider.step}
        value={value}
        onChange={(event: Event) => {
          const input = event.currentTarget as HTMLInputElement;
          const before = values.peek();
          if (!slider.readOnly)
            setValues(moveThumb(before, index, input.valueAsNumber, slider));
          syncInput(input, value);
          // キーや読み上げソフトでの操作は、1 回ごとに終わり。利用側が描き直したあとの値を見る
          if (!drag.active) queueMicrotask(() => finish(before));
        }}
        onPointerDown={() => {
          if (drag.active) return;
          drag.active = true;
          const before = values.peek();
          onDragEnd(() => {
            drag.active = false;
            finish(before);
          });
        }}
        style={inputStyle}
        data-scope="slider"
        data-part="input"
      />
      <div {...props} style={thumbStyle} data-scope="slider" data-part="thumb">
        {children}
      </div>
    </ThumbContext.Provider>
  );
}

/** 目盛りを並べる場所。値は input が読み上げるので、読み上げからは外す */
function MarkerGroup(props: ComponentProps<"div">) {
  return (
    <div
      data-orientation={useSlider().orientation}
      aria-hidden="true"
      {...props}
      data-scope="slider"
      data-part="marker-group"
    />
  );
}

function Marker({
  value,
  style,
  ...props
}: ComponentProps<"span"> & { value: number }) {
  const slider = useSlider();
  const state = computed(() => markerState(value, slider.values.value));
  return (
    <span
      {...props}
      style={{
        ...vars({ "--hs-slider-position": toRatio(value, slider) }),
        ...style,
      }}
      data-state={state}
      data-scope="slider"
      data-part="marker"
    />
  );
}

/** ドラッグしている間だけ、つまみの上に出る値。Thumb の中に置く */
function DraggingIndicator({ children, ...props }: ComponentProps<"span">) {
  const index = useContext(ThumbContext);
  const { values } = useSlider();
  const value = computed(() => values.value[index]);
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="slider"
      data-part="dragging-indicator"
    >
      {children ?? value}
    </span>
  );
}

/** 値を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: {
    value: number[];
    setValue: (value: number[]) => void;
  }) => Child;
}) {
  const { values, setValues } = useSlider();
  return <>{children(useValues({ value: values, setValue: setValues }))}</>;
}

export const Slider = {
  Root,
  Label,
  ValueText,
  Control,
  Track,
  Range,
  Thumb,
  MarkerGroup,
  Marker,
  DraggingIndicator,
  Context,
};

import * as colorPicker from "@zag-js/color-picker";
import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, type ReadonlySignal } from "hono/jsx/signal";
import {
  FieldContext,
  useArkFieldProps,
  useFieldDescribedBy,
} from "../field-context";
import { read, useElementRef, type MaybeSignal } from "../hono-jsx";
import { Portal } from "../portal";
import { isUnchanged, syncDefaultFormat } from "./color-picker-behavior";
import { useFields, useMachine, usePart, type MachineProps, type PartProps } from "../zag";
// 入力欄の見た目は Input と同じなので、CSS を共有する
import "../input/input.css";
import "./color-picker.css";

// 動きは Zag.js、見た目は color-picker.css と input.css。部品の名前と props は、React 版（Ark UI の形）にそろえている
export { parse as parseColor } from "@zag-js/color-picker";
export type { Color, ColorFormat } from "@zag-js/color-picker";

const ColorPickerContext = createContext<ReadonlySignal<colorPicker.Api> | null>(
  null,
);
// Area、ChannelSlider、Swatch の中の部品が読む値
const AreaPropsContext = createContext<ReadonlySignal<colorPicker.AreaProps> | null>(
  null,
);
const ChannelPropsContext =
  createContext<ReadonlySignal<colorPicker.ChannelProps> | null>(null);
const SwatchPropsContext =
  createContext<ReadonlySignal<colorPicker.SwatchProps> | null>(null);
// View の format。中の ChannelSlider が、この形式の値を使う
const FormatContext = createContext<colorPicker.ColorFormat | undefined>(undefined);
// Control の中か。同じ channel の入力欄が Content にもあるとき、Field.Label が指すのは Control の中のもの
const ControlContext = createContext(false);
// Root の invalid を ChannelInput に渡す。Zag は aria-invalid を付けない
const InvalidContext = createContext<MaybeSignal<boolean | undefined>>(undefined);

function useColorPicker() {
  const context = useContext(ColorPickerContext);
  if (!context)
    throw new Error("ColorPicker の部品は ColorPicker.Root の中に置く");
  return context;
}

function useArea() {
  const context = useContext(AreaPropsContext);
  if (!context) throw new Error("AreaThumb などは ColorPicker.Area の中に置く");
  return context;
}

function useChannel() {
  const context = useContext(ChannelPropsContext);
  if (!context)
    throw new Error(
      "ChannelSliderTrack などは ColorPicker.ChannelSlider の中に置く",
    );
  return context;
}

type RootProps = Omit<PartProps<"div">, keyof colorPicker.Props> &
  MachineProps<colorPicker.Props>;

function Root(props: RootProps) {
  const [machineProps, rootProps] = colorPicker.splitProps(
    useArkFieldProps(props as colorPicker.Props),
  );
  const { api } = useMachine(colorPicker.machine, colorPicker.connect, machineProps);
  return (
    <ColorPickerContext.Provider value={api}>
      <InvalidContext.Provider value={machineProps.invalid}>
        {usePart("div", () => api.value.getRootProps(), rootProps)}
      </InvalidContext.Provider>
    </ColorPickerContext.Provider>
  );
}

function Label(props: PartProps<"label">) {
  const api = useColorPicker();
  return usePart("label", () => api.value.getLabelProps(), props);
}

function Control(props: PartProps<"div">) {
  const api = useColorPicker();
  return (
    <ControlContext.Provider value={true}>
      {usePart("div", () => api.value.getControlProps(), props)}
    </ControlContext.Provider>
  );
}

type ZagProps = { value?: unknown; onFocusOut?: (event: FocusEvent) => void };

// Zag の Label と同じく、Control の中の hex の入力欄を Field.Label と結び付ける。
// 名前は、Zag が付ける aria-label（channel の名前）の前に、ラベルの文字を足す
function ChannelInput({
  channel,
  orientation,
  ...props
}: PartProps<"input"> & colorPicker.ChannelInputProps) {
  const api = useColorPicker();
  const field = useContext(FieldContext);
  const inControl = useContext(ControlContext);
  const invalid = useContext(InvalidContext);
  const generatedId = useId();
  const isLabelled = inControl && channel === "hex";
  const id =
    props.id ?? (field ? ((isLabelled && field.controlId) || generatedId) : undefined);
  const own = {
    "aria-describedby": field?.describedBy,
    "aria-invalid": computed(() => (read(invalid) ? "true" : undefined)),
    "aria-labelledby": field ? `${field.labelId} ${id}` : undefined,
    ...props,
    id,
  };
  const getProps = () => {
    // useMachine が、onBlur を onFocusOut に、defaultValue を value に変えている
    const inputProps = api.value.getChannelInputProps({
      channel,
      orientation,
    }) as ZagProps;
    const triggerProps = api.value.getTriggerProps() as ZagProps;
    const onFocusOut = (event: FocusEvent) => {
      // 変えていなければ、フォーカスが外れたことだけを伝える
      const input = event.currentTarget as HTMLInputElement;
      const unchanged = isUnchanged(input, inputProps.value);
      (unchanged ? triggerProps : inputProps).onFocusOut?.(event);
    };
    return { ...inputProps, onFocusOut };
  };
  return usePart("input", getProps, own);
}

function Trigger(props: PartProps<"button">) {
  const api = useColorPicker();
  return usePart("button", () => api.value.getTriggerProps(), {
    "aria-describedby": useFieldDescribedBy(),
    ...props,
  });
}

/** 今の色。見た目は、SwatchTrigger の中にあるかどうかで CSS が決める */
function ValueSwatch({
  respectAlpha,
  ...props
}: PartProps<"div"> & { respectAlpha?: boolean }) {
  const api = useColorPicker();
  const swatch = computed(() => ({
    respectAlpha,
    value: api.value.valueAsString,
  }));
  return (
    <SwatchPropsContext.Provider value={swatch}>
      {usePart("div", () => api.value.getSwatchProps(swatch.value), props)}
    </SwatchPropsContext.Provider>
  );
}

function ValueText({
  format,
  children,
  ...props
}: PartProps<"span"> & {
  format?: Parameters<colorPicker.Color["toString"]>[0];
}) {
  const api = useColorPicker();
  const text = computed(() =>
    format ? api.value.value.toString(format) : api.value.valueAsString,
  );
  return usePart("span", () => api.value.getValueTextProps(), {
    ...props,
    children: children || text,
  });
}

function Positioner(props: PartProps<"div">) {
  const api = useColorPicker();
  return (
    <Portal>{usePart("div", () => api.value.getPositionerProps(), props)}</Portal>
  );
}

function Content(props: PartProps<"div">) {
  const api = useColorPicker();
  return usePart("div", () => api.value.getContentProps(), props);
}

function Area({
  xChannel,
  yChannel,
  ...props
}: PartProps<"div"> & colorPicker.AreaProps) {
  const api = useColorPicker();
  const area = computed(() => ({ xChannel, yChannel }));
  return (
    <AreaPropsContext.Provider value={area}>
      {usePart("div", () => api.value.getAreaProps(area.value), props)}
    </AreaPropsContext.Provider>
  );
}

function AreaBackground(props: PartProps<"div">) {
  const api = useColorPicker();
  const area = useArea();
  return usePart("div", () => api.value.getAreaBackgroundProps(area.value), props);
}

function AreaThumb(props: PartProps<"div">) {
  const api = useColorPicker();
  const area = useArea();
  return usePart("div", () => api.value.getAreaThumbProps(area.value), props);
}

function EyeDropperTrigger(props: PartProps<"button">) {
  const api = useColorPicker();
  return usePart("button", () => api.value.getEyeDropperTriggerProps(), props);
}

/** format が合っているときだけ表示する */
function View({
  format,
  ...props
}: PartProps<"div"> & { format: colorPicker.ColorFormat }) {
  const api = useColorPicker();
  const isCurrent = computed(() => api.value.format === format);
  const view = usePart(
    "div",
    () => ({
      "data-scope": "color-picker",
      "data-part": "view",
      "data-format": format,
    }),
    props,
  );
  if (!isCurrent.value) return null;
  return <FormatContext.Provider value={format}>{view}</FormatContext.Provider>;
}

function ChannelSlider({
  channel,
  orientation,
  ...props
}: PartProps<"div"> & colorPicker.ChannelProps) {
  const api = useColorPicker();
  const format = useContext(FormatContext);
  const slider = computed(() => ({ channel, orientation, format }));
  return (
    <ChannelPropsContext.Provider value={slider}>
      {usePart("div", () => api.value.getChannelSliderProps(slider.value), props)}
    </ChannelPropsContext.Provider>
  );
}

function ChannelSliderTrack(props: PartProps<"div">) {
  const api = useColorPicker();
  const slider = useChannel();
  return usePart(
    "div",
    () => api.value.getChannelSliderTrackProps(slider.value),
    props,
  );
}

function ChannelSliderThumb(props: PartProps<"div">) {
  const api = useColorPicker();
  const slider = useChannel();
  return usePart(
    "div",
    () => api.value.getChannelSliderThumbProps(slider.value),
    props,
  );
}

function ChannelSliderLabel(props: PartProps<"label">) {
  const api = useColorPicker();
  const slider = useChannel();
  return usePart(
    "label",
    () => api.value.getChannelSliderLabelProps(slider.value),
    props,
  );
}

/**
 * チャンネルの値。hex を入力すると、Zag は format を変えずに値だけを RGB にする。
 * そのまま hue などを読むと例外になるので、format にそろえてから読む
 */
function ChannelSliderValueText({ children, ...props }: PartProps<"span">) {
  const api = useColorPicker();
  const slider = useChannel();
  const text = computed(() => {
    const { value, format } = api.value;
    return value.toFormat(format).formatChannelValue(slider.value.channel, "en-US");
  });
  return usePart(
    "span",
    () => api.value.getChannelSliderValueTextProps(slider.value),
    { ...props, children: children ?? text },
  );
}

/** 透明な色の後ろに置く、市松模様 */
function TransparencyGrid({
  size,
  ...props
}: PartProps<"div"> & colorPicker.TransparencyGridProps) {
  const api = useColorPicker();
  return usePart("div", () => api.value.getTransparencyGridProps({ size }), props);
}

function FormatTrigger(props: PartProps<"button">) {
  const api = useColorPicker();
  return usePart("button", () => api.value.getFormatTriggerProps(), props);
}

function FormatSelect({
  ref,
  ...props
}: Omit<PartProps<"select">, "children">) {
  const api = useColorPicker();
  const { format: current } = api.peek();
  const format = computed(() => api.value.format);
  const selectRef = useElementRef(ref, (select: HTMLSelectElement) =>
    format.subscribe((next) => syncDefaultFormat(select, next)),
  );
  return usePart("select", () => api.value.getFormatSelectProps(), {
    ...props,
    ref: selectRef,
    children: ["rgba", "hsla", "hsba"].map((format) => (
      <option key={format} value={format} selected={format === current}>
        {format}
      </option>
    )),
  });
}

function SwatchGroup(props: PartProps<"div">) {
  const api = useColorPicker();
  return usePart("div", () => api.value.getSwatchGroupProps(), props);
}

function SwatchTrigger({
  value,
  disabled,
  ...props
}: Omit<PartProps<"button">, "value"> & colorPicker.SwatchTriggerProps) {
  const api = useColorPicker();
  return usePart(
    "button",
    () => api.value.getSwatchTriggerProps({ value, disabled }),
    props,
  );
}

/** 選択中の印。選択していない色では hidden になる */
function SwatchIndicator(props: PartProps<"div">) {
  const api = useColorPicker();
  const swatch = useContext(SwatchPropsContext);
  if (!swatch)
    throw new Error("ColorPicker.SwatchIndicator は ColorPicker.Swatch の中に置く");
  return usePart("div", () => api.value.getSwatchIndicatorProps(swatch.value), props);
}

function Swatch({
  value,
  respectAlpha,
  ...props
}: Omit<PartProps<"div">, "value"> & colorPicker.SwatchProps) {
  const api = useColorPicker();
  const swatch = computed(() => ({ value, respectAlpha }));
  return (
    <SwatchPropsContext.Provider value={swatch}>
      {usePart("div", () => api.value.getSwatchProps(swatch.value), props)}
    </SwatchPropsContext.Provider>
  );
}

/** フォームの送信用 */
function HiddenInput(props: PartProps<"input">) {
  const api = useColorPicker();
  return usePart("input", () => api.value.getHiddenInputProps(), props);
}

/** 状態を読む、外から変える。読んだ値が変わると、この中だけが描き直される */
function Context({ children }: { children: (api: colorPicker.Api) => Child }) {
  return <>{children(useFields(useColorPicker()))}</>;
}

export const ColorPicker = {
  Root,
  Label,
  Control,
  ChannelInput,
  Trigger,
  ValueSwatch,
  ValueText,
  Positioner,
  Content,
  Area,
  AreaBackground,
  AreaThumb,
  EyeDropperTrigger,
  View,
  ChannelSlider,
  ChannelSliderTrack,
  ChannelSliderThumb,
  ChannelSliderLabel,
  ChannelSliderValueText,
  TransparencyGrid,
  FormatTrigger,
  FormatSelect,
  SwatchGroup,
  SwatchTrigger,
  SwatchIndicator,
  Swatch,
  HiddenInput,
  Context,
};

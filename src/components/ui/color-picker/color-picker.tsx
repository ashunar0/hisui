"use client";

import {
  ColorPicker as ArkColorPicker,
  useColorPickerContext,
} from "@ark-ui/react/color-picker";
import { ark } from "@ark-ui/react/factory";
import { useLocaleContext } from "@ark-ui/react/locale";
import { mergeProps } from "@ark-ui/react/utils";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type FocusEvent,
} from "react";
import {
  FieldContext,
  useArkFieldProps,
  useFieldDescribedBy,
} from "../field-context";
import { Portal } from "../portal";
import { isUnchanged, syncDefaultFormat } from "./color-picker-behavior";
// 入力欄の見た目は Input と同じなので、CSS を共有する
import "../input/input.css";
import "./color-picker.css";

// 動きは Ark UI（Zag.js）、見た目は color-picker.css と input.css。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

// ChannelSlider の channel を ChannelSliderValueText に渡す。Ark UI の context は公開されていない
const ChannelContext = createContext<
  ComponentProps<typeof ArkColorPicker.ChannelSlider>["channel"] | undefined
>(undefined);

// Control の中か。同じ channel の入力欄が Content にもあるとき、Field.Label が指すのは Control の中のもの
const ControlContext = createContext(false);
// Root の invalid を ChannelInput に渡す。Ark UI は aria-invalid を付けない
const InvalidContext = createContext<boolean | undefined>(undefined);

function Root(props: ComponentProps<typeof ArkColorPicker.Root>) {
  const rootProps = useArkFieldProps(props);
  return (
    <InvalidContext.Provider value={rootProps.invalid}>
      <ArkColorPicker.Root
        {...rootProps}
        data-scope="color-picker"
        data-part="root"
      />
    </InvalidContext.Provider>
  );
}

function Label(props: ComponentProps<typeof ArkColorPicker.Label>) {
  return (
    <ArkColorPicker.Label
      {...props}
      data-scope="color-picker"
      data-part="label"
    />
  );
}

function Control(props: ComponentProps<typeof ArkColorPicker.Control>) {
  return (
    <ControlContext.Provider value={true}>
      <ArkColorPicker.Control
        {...props}
        data-scope="color-picker"
        data-part="control"
      />
    </ControlContext.Provider>
  );
}

// Ark UI の Label と同じく、Control の中の hex の入力欄を Field.Label と結び付ける。
// 名前は、Ark UI が付ける aria-label（channel の名前）の前に、ラベルの文字を足す。
// onBlur を差し替えるので、ArkColorPicker.ChannelInput は使わず、同じものをここで組み立てる
function ChannelInput({
  channel,
  orientation,
  ...props
}: ComponentProps<typeof ArkColorPicker.ChannelInput>) {
  const picker = useColorPickerContext();
  const field = useContext(FieldContext);
  const inControl = useContext(ControlContext);
  const invalid = useContext(InvalidContext);
  const generatedId = useId();
  const isLabelled = inControl && channel === "hex";
  const id =
    props.id ?? (field && ((isLabelled && field.controlId) || generatedId));
  const inputProps = picker.getChannelInputProps({ channel, orientation });
  const onBlur = (event: FocusEvent<HTMLInputElement>) => {
    // 変えていなければ、フォーカスが外れたことだけを伝える
    const unchanged = isUnchanged(event.currentTarget, inputProps.defaultValue);
    (unchanged ? picker.getTriggerProps() : inputProps).onBlur?.(event as never);
  };
  return (
    <ark.input
      {...mergeProps(
        { ...inputProps, onBlur },
        {
          "aria-describedby": field?.describedBy,
          "aria-invalid": invalid ? "true" : undefined,
          "aria-labelledby": field ? `${field.labelId} ${id}` : undefined,
          ...props,
        },
      )}
      id={id ?? undefined}
      data-scope="color-picker"
      data-part="channel-input"
    />
  );
}

function Trigger(props: ComponentProps<typeof ArkColorPicker.Trigger>) {
  return (
    <ArkColorPicker.Trigger
      aria-describedby={useFieldDescribedBy()}
      {...props}
      data-scope="color-picker"
      data-part="trigger"
    />
  );
}

// Ark UI は Swatch と同じ data-part="swatch" を付ける。見た目の違いは、SwatchTrigger の中にあるかどうかで CSS が決める
function ValueSwatch(props: ComponentProps<typeof ArkColorPicker.ValueSwatch>) {
  return (
    <ArkColorPicker.ValueSwatch
      {...props}
      data-scope="color-picker"
      data-part="swatch"
    />
  );
}

function Positioner(props: ComponentProps<typeof ArkColorPicker.Positioner>) {
  return (
    <Portal>
      <ArkColorPicker.Positioner
        {...props}
        data-scope="color-picker"
        data-part="positioner"
      />
    </Portal>
  );
}

function ValueText(props: ComponentProps<typeof ArkColorPicker.ValueText>) {
  return (
    <ArkColorPicker.ValueText
      {...props}
      data-scope="color-picker"
      data-part="value-text"
    />
  );
}

function Content(props: ComponentProps<typeof ArkColorPicker.Content>) {
  return (
    <ArkColorPicker.Content
      {...props}
      data-scope="color-picker"
      data-part="content"
    />
  );
}

function Area(props: ComponentProps<typeof ArkColorPicker.Area>) {
  return (
    <ArkColorPicker.Area
      {...props}
      data-scope="color-picker"
      data-part="area"
    />
  );
}

function AreaBackground(props: ComponentProps<typeof ArkColorPicker.AreaBackground>) {
  return (
    <ArkColorPicker.AreaBackground
      {...props}
      data-scope="color-picker"
      data-part="area-background"
    />
  );
}

function AreaThumb(props: ComponentProps<typeof ArkColorPicker.AreaThumb>) {
  return (
    <ArkColorPicker.AreaThumb
      {...props}
      data-scope="color-picker"
      data-part="area-thumb"
    />
  );
}

function EyeDropperTrigger(props: ComponentProps<typeof ArkColorPicker.EyeDropperTrigger>) {
  return (
    <ArkColorPicker.EyeDropperTrigger
      {...props}
      data-scope="color-picker"
      data-part="eye-dropper-trigger"
    />
  );
}

function ChannelSlider(
  props: ComponentProps<typeof ArkColorPicker.ChannelSlider>,
) {
  return (
    <ChannelContext.Provider value={props.channel}>
      <ArkColorPicker.ChannelSlider
        {...props}
        data-scope="color-picker"
        data-part="channel-slider"
      />
    </ChannelContext.Provider>
  );
}

function ChannelSliderTrack(props: ComponentProps<typeof ArkColorPicker.ChannelSliderTrack>) {
  return (
    <ArkColorPicker.ChannelSliderTrack
      {...props}
      data-scope="color-picker"
      data-part="channel-slider-track"
    />
  );
}

function ChannelSliderThumb(props: ComponentProps<typeof ArkColorPicker.ChannelSliderThumb>) {
  return (
    <ArkColorPicker.ChannelSliderThumb
      {...props}
      data-scope="color-picker"
      data-part="channel-slider-thumb"
    />
  );
}

function ChannelSliderLabel(props: ComponentProps<typeof ArkColorPicker.ChannelSliderLabel>) {
  return (
    <ArkColorPicker.ChannelSliderLabel
      {...props}
      data-scope="color-picker"
      data-part="channel-slider-label"
    />
  );
}

/**
 * チャンネルの値。hex を入力すると、Ark UI は format を変えずに値だけを RGB にする。
 * そのまま hue などを読むと例外になり、画面全体が消えるので、format にそろえてから読む
 */
function ChannelSliderValueText({
  children,
  ...props
}: ComponentProps<typeof ArkColorPicker.ChannelSliderValueText>) {
  const { value, format } = useColorPickerContext();
  const { locale } = useLocaleContext();
  const channel = useContext(ChannelContext);
  return (
    <ArkColorPicker.ChannelSliderValueText
      {...props}
      data-scope="color-picker"
      data-part="channel-slider-value-text"
    >
      {children ??
        (channel && value.toFormat(format).formatChannelValue(channel, locale))}
    </ArkColorPicker.ChannelSliderValueText>
  );
}

function TransparencyGrid(props: ComponentProps<typeof ArkColorPicker.TransparencyGrid>) {
  return (
    <ArkColorPicker.TransparencyGrid
      {...props}
      data-scope="color-picker"
      data-part="transparency-grid"
    />
  );
}

function FormatTrigger(props: ComponentProps<typeof ArkColorPicker.FormatTrigger>) {
  return (
    <ArkColorPicker.FormatTrigger
      {...props}
      data-scope="color-picker"
      data-part="format-trigger"
    />
  );
}

function FormatSelect({
  ref,
  ...props
}: ComponentProps<typeof ArkColorPicker.FormatSelect>) {
  const { format } = useColorPickerContext();
  const selectRef = useRef<HTMLSelectElement>(null);
  const setRef = useCallback(
    (node: HTMLSelectElement | null) => {
      selectRef.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );
  useEffect(() => {
    if (selectRef.current) syncDefaultFormat(selectRef.current, format);
  }, [format]);
  return (
    <ArkColorPicker.FormatSelect
      {...props}
      ref={setRef}
      data-scope="color-picker"
      data-part="format-select"
    />
  );
}

function SwatchGroup(props: ComponentProps<typeof ArkColorPicker.SwatchGroup>) {
  return (
    <ArkColorPicker.SwatchGroup
      {...props}
      data-scope="color-picker"
      data-part="swatch-group"
    />
  );
}

function SwatchTrigger(props: ComponentProps<typeof ArkColorPicker.SwatchTrigger>) {
  return (
    <ArkColorPicker.SwatchTrigger
      {...props}
      data-scope="color-picker"
      data-part="swatch-trigger"
    />
  );
}

function SwatchIndicator(props: ComponentProps<typeof ArkColorPicker.SwatchIndicator>) {
  return (
    <ArkColorPicker.SwatchIndicator
      {...props}
      data-scope="color-picker"
      data-part="swatch-indicator"
    />
  );
}

function Swatch(props: ComponentProps<typeof ArkColorPicker.Swatch>) {
  return (
    <ArkColorPicker.Swatch
      {...props}
      data-scope="color-picker"
      data-part="swatch"
    />
  );
}

export const ColorPicker = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkColorPicker.RootProvider,
  Context: ArkColorPicker.Context,
  View: ArkColorPicker.View,
  HiddenInput: ArkColorPicker.HiddenInput,
  Root,
  Label,
  Control,
  ChannelInput,
  Trigger,
  ValueSwatch,
  Positioner,
  ValueText,
  Content,
  Area,
  AreaBackground,
  AreaThumb,
  EyeDropperTrigger,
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
};

// ColorPicker。&open で最初から開く（見た目の比較用）
import { parseColor } from "@ark-ui/react/color-picker";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/components/ui/color-picker";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Popover } from "@/components/ui/popover";
import { log } from "../log";

const defaultOpen = new URLSearchParams(location.search).has("open");

function Slider({ channel }: { channel: "hue" | "alpha" }) {
  return (
    <ColorPicker.ChannelSlider channel={channel}>
      <ColorPicker.ChannelSliderLabel>{channel}</ColorPicker.ChannelSliderLabel>
      <ColorPicker.ChannelSliderValueText />
      <ColorPicker.ChannelSliderTrack>
        {channel === "alpha" && <ColorPicker.TransparencyGrid />}
        <ColorPicker.ChannelSliderThumb />
      </ColorPicker.ChannelSliderTrack>
    </ColorPicker.ChannelSlider>
  );
}

type Props = Partial<ComponentProps<typeof ColorPicker.Root>> & { label?: boolean };
function Basic({ label = true, ...props }: Props) {
  return (
    <ColorPicker.Root
      defaultValue={parseColor("#10b981").toFormat("hsla")}
      defaultOpen={defaultOpen}
      onValueChangeEnd={(d) => log(d.value.toString("hex"))}
      onOpenChange={(d) => log("open:" + d.open)}
      className="w-72"
      {...props}
    >
      {label && <ColorPicker.Label>label</ColorPicker.Label>}
      <ColorPicker.Control>
        <ColorPicker.ChannelInput channel="hex" />
        <ColorPicker.Trigger>
          <ColorPicker.ValueSwatch />
        </ColorPicker.Trigger>
        <ColorPicker.ValueText />
      </ColorPicker.Control>
      <ColorPicker.Positioner>
        <ColorPicker.Content>
          <ColorPicker.Area>
            <ColorPicker.AreaBackground />
            <ColorPicker.AreaThumb />
          </ColorPicker.Area>
          <ColorPicker.View format="hsla">
            <Slider channel="hue" />
            <Slider channel="alpha" />
          </ColorPicker.View>
          <ColorPicker.EyeDropperTrigger>◎</ColorPicker.EyeDropperTrigger>
          <ColorPicker.FormatTrigger>format</ColorPicker.FormatTrigger>
          <ColorPicker.FormatSelect />
          <ColorPicker.SwatchGroup>
            {["#10b981", "#ef4444", "#f8fafc"].map((color) => (
              <ColorPicker.SwatchTrigger key={color} value={color}>
                <ColorPicker.Swatch value={color}>
                  <ColorPicker.SwatchIndicator>✓</ColorPicker.SwatchIndicator>
                </ColorPicker.Swatch>
              </ColorPicker.SwatchTrigger>
            ))}
          </ColorPicker.SwatchGroup>
        </ColorPicker.Content>
      </ColorPicker.Positioner>
      <ColorPicker.HiddenInput />
    </ColorPicker.Root>
  );
}

function Controlled() {
  const [value, setValue] = useState(() => parseColor("#10b981").toFormat("hsla"));
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button onClick={() => setLock(!lock)}>lock</Button>
      <Basic value={value} onValueChange={(d) => !lock && setValue(d.value)} />
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  disabled: <Basic disabled />,
  invalid: <Basic invalid />,
  controlled: <Controlled />,
  form: (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        log("submit:" + new FormData(e.currentTarget).get("color"));
      }}
    >
      <Basic name="color" />
      <Button type="submit">submit</Button>
    </form>
  ),
  field: (
    <Field.Root invalid required>
      <Field.Label>field label</Field.Label>
      <Basic label={false} />
      <Field.ErrorText>error</Field.ErrorText>
    </Field.Root>
  ),
  fieldDisabled: (
    <Field.Root disabled>
      <Field.Label>field label</Field.Label>
      <Basic label={false} />
    </Field.Root>
  ),
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Basic />
      </Dialog.Content>
    </Dialog.Root>
  ),
  inPopover: (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button>popover</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Basic />
      </Popover.Content>
    </Popover.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

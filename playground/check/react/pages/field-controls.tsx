// Field の中の、Ark UI で動く入力の部品。ラベルとエラー文が、操作する要素に結び付いているかを見る
import { parseColor } from "@ark-ui/react/color-picker";
import type { ReactNode } from "react";
import { ColorPicker } from "@/components/ui/color-picker";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";
import { Select, createListCollection } from "@/components/ui/select";
import { TagsInput } from "@/components/ui/tags-input";

const collection = createListCollection({ items: ["a", "b"] });
const query = new URLSearchParams(location.search);
const selectParts = (
  <>
    <Select.Control>
      <Select.Trigger>
        <Select.ValueText placeholder="-" />
      </Select.Trigger>
    </Select.Control>
    <Select.Content>
      <Select.List>
        <Select.Item item="a">a</Select.Item>
      </Select.List>
    </Select.Content>
  </>
);

const cases: Record<string, ReactNode> = {
  select: (
    <Select.Root collection={collection}>
      {selectParts}
      <Select.HiddenSelect />
    </Select.Root>
  ),
  selectOnly: <Select.Root collection={collection}>{selectParts}</Select.Root>,
  combobox: (
    <Combobox.Root collection={collection}>
      <Combobox.Control>
        <Combobox.Input />
        <Combobox.Trigger />
      </Combobox.Control>
    </Combobox.Root>
  ),
  tags: (
    <TagsInput.Root defaultValue={["x"]}>
      <TagsInput.Control>
        <TagsInput.Input />
      </TagsInput.Control>
      <TagsInput.HiddenInput />
    </TagsInput.Root>
  ),
  color: (
    <ColorPicker.Root defaultValue={parseColor("#10b981")}>
      <ColorPicker.Control>
        <ColorPicker.ChannelInput channel="hex" />
        <ColorPicker.ChannelInput channel="alpha" />
        <ColorPicker.Trigger>
          <ColorPicker.ValueSwatch />
        </ColorPicker.Trigger>
      </ColorPicker.Control>
      <ColorPicker.HiddenInput />
    </ColorPicker.Root>
  ),
  colorTrigger: (
    <ColorPicker.Root defaultValue={parseColor("#10b981")}>
      <ColorPicker.Control>
        <ColorPicker.Trigger>
          <ColorPicker.ValueSwatch />
        </ColorPicker.Trigger>
      </ColorPicker.Control>
      <ColorPicker.Positioner>
        <ColorPicker.Content>content</ColorPicker.Content>
      </ColorPicker.Positioner>
      <ColorPicker.HiddenInput />
    </ColorPicker.Root>
  ),
  date: (
    <DatePicker.Root selectionMode="range">
      <DatePicker.Control>
        <DatePicker.Input index={0} />
        <DatePicker.Input index={1} />
        <DatePicker.Trigger>□</DatePicker.Trigger>
      </DatePicker.Control>
    </DatePicker.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return (
    <Field.Root invalid={!query.has("valid")} disabled={query.has("disabled")}>
      <Field.Label>Name</Field.Label>
      {cases[name]}
      <Field.HelperText>Help</Field.HelperText>
      <Field.ErrorText>Error</Field.ErrorText>
    </Field.Root>
  );
}

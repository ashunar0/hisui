// 浮く面の高さ。項目が多いときと、画面が低いときに、画面からはみ出さないかを見る
import type { ReactNode } from "react";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Menu } from "@/components/ui/menu";
import { Select, createListCollection } from "@/components/ui/select";
import ColorD from "@/screens/docs/components/demos/color-picker/full";

const query = new URLSearchParams(location.search);
const items = Array.from({ length: Number(query.get("count") ?? 60) }, (_, i) => `item ${i + 1}`);
const collection = createListCollection({ items });

const select = (
  <Select.Root collection={collection}>
    <Select.Control>
      <Select.Trigger>
        <Select.ValueText placeholder="-" />
      </Select.Trigger>
    </Select.Control>
    <Select.Content>
      <Select.List>
        {items.map((item) => (
          <Select.Item key={item} item={item}>
            <Select.ItemText>{item}</Select.ItemText>
          </Select.Item>
        ))}
      </Select.List>
    </Select.Content>
  </Select.Root>
);
const menu = (children?: ReactNode) => (
  <Menu.Root>
    <Menu.Trigger>open</Menu.Trigger>
    <Menu.Content>
      {children}
      {items.map((item) => (
        <Menu.Item key={item} value={item}>{item}</Menu.Item>
      ))}
    </Menu.Content>
  </Menu.Root>
);
const cases: Record<string, ReactNode> = {
  menu: menu(),
  menuSub: menu(
    <Menu.Root>
      <Menu.TriggerItem>sub</Menu.TriggerItem>
      <Menu.Content>
        {items.map((item) => (
          <Menu.Item key={item} value={item}>{`sub ${item}`}</Menu.Item>
        ))}
      </Menu.Content>
    </Menu.Root>,
  ),
  menuArrow: menu(<Menu.Arrow><Menu.ArrowTip /></Menu.Arrow>),
  select,
  combobox: (
    <Combobox.Root collection={collection}>
      <Combobox.Control>
        <Combobox.Input />
        <Combobox.Trigger />
      </Combobox.Control>
      <Combobox.Content>
        {items.map((item) => (
          <Combobox.Item key={item} item={item}>
            <Combobox.ItemText>{item}</Combobox.ItemText>
          </Combobox.Item>
        ))}
      </Combobox.Content>
    </Combobox.Root>
  ),
  "date-picker": (
    <DatePicker.Root>
      <DatePicker.Control>
        <DatePicker.Input />
        <DatePicker.Trigger>□</DatePicker.Trigger>
      </DatePicker.Control>
      <DatePicker.Content>
        <DatePicker.Calendar />
      </DatePicker.Content>
    </DatePicker.Root>
  ),
  "color-picker": <ColorD />,
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        {select}
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return <div style={{ paddingTop: Number(query.get("top") ?? 0) }}>{cases[name]}</div>;
}

// Dialog と Drawer の中に、浮かせて出す部品を置く。case は dialog-menu のように「入れ物-部品」
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { HoverCard } from "@/components/ui/hover-card";
import { Menu } from "@/components/ui/menu";
import { Popover } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import ColorPickerD from "@/screens/docs/components/demos/color-picker/full";
import ComboboxD from "@/screens/docs/components/demos/combobox/basic";
import DatePickerD from "@/screens/docs/components/demos/date-picker/basic";
import SelectD from "@/screens/docs/components/demos/select/basic";
import { log } from "../log";

const parts: Record<string, () => ReactNode> = {
  "color-picker": ColorPickerD,
  combobox: ComboboxD,
  "date-picker": DatePickerD,
  select: SelectD,
  menu: () => (
    <Menu.Root onSelect={({ value }) => log(`menu:${value}`)}>
      <Menu.Trigger asChild>
        <Button>trigger</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="one">One</Menu.Item>
        <Menu.Item value="two">Two</Menu.Item>
      </Menu.Content>
    </Menu.Root>
  ),
  popover: () => (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button>trigger</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Popover.Title>P</Popover.Title>
        <Button onClick={() => log("inside")}>inside</Button>
      </Popover.Content>
    </Popover.Root>
  ),
  "hover-card": () => (
    <HoverCard.Root>
      <HoverCard.Trigger asChild>
        <Button>trigger</Button>
      </HoverCard.Trigger>
      <HoverCard.Content>
        <Button onClick={() => log("inside")}>inside</Button>
      </HoverCard.Content>
    </HoverCard.Root>
  ),
  tooltip: () => (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button onClick={() => log("trigger")}>trigger</Button>
      </Tooltip.Trigger>
      <Tooltip.Content>tip</Tooltip.Content>
    </Tooltip.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  const [, box, part] = /^(dialog|drawer)-(.+)$/.exec(name)!;
  const Part = parts[part!]!;
  const Box = box === "drawer" ? Drawer : Dialog;
  return (
    <Box.Root onOpenChange={(d: { open: boolean }) => log(`box:${d.open}`)}>
      <Box.Trigger asChild>
        <Button>open</Button>
      </Box.Trigger>
      <Box.Content>
        <Box.Title>T</Box.Title>
        <button type="button">before</button>
        <Part />
      </Box.Content>
    </Box.Root>
  );
}

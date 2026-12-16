// 画面より高い面。はみ出した部分を見られるか、中で開いた候補が切り取られないかを見る
import type { ReactNode } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { HoverCard } from "@/components/ui/hover-card";
import { Popover } from "@/components/ui/popover";
import { Select, createListCollection } from "@/components/ui/select";
import { Toaster, toaster } from "@/components/ui/toast";
import ComboboxD from "@/screens/docs/components/demos/combobox/basic";
import MenuD from "@/screens/docs/components/demos/menu/basic";
import DateD from "@/screens/docs/components/demos/date-picker/basic";
import ColorD from "@/screens/docs/components/demos/color-picker/full";
import { Tooltip } from "@/components/ui/tooltip";
import { log } from "../log";
import TooltipD from "@/screens/docs/components/demos/tooltip/basic";
import CommandD from "@/screens/docs/components/demos/command/dialog";

const query = new URLSearchParams(location.search);
const collection = createListCollection({ items: ["a", "b", "c", "d", "e"] });
const SelectD = ({ open }: { open?: boolean }) => (
  <Select.Root collection={collection} defaultOpen={open}>
    <Select.Control>
      <Select.Trigger><Select.ValueText placeholder="-" /></Select.Trigger>
    </Select.Control>
    <Select.Content>
      <Select.List>
        {collection.items.map((item) => (
          <Select.Item key={item} item={item}><Select.ItemText>{item}</Select.ItemText></Select.Item>
        ))}
      </Select.List>
    </Select.Content>
  </Select.Root>
);
const PopoverD = () => (
  <Popover.Root>
    <Popover.Trigger>inner popover</Popover.Trigger>
    <Popover.Content><Popover.Title>浮く面</Popover.Title></Popover.Content>
  </Popover.Root>
);
const subs: Record<string, ReactNode> = {
  select: <SelectD />,
  selectOpen: <SelectD open />,
  combobox: <ComboboxD />,
  menu: <MenuD />,
  popover: <PopoverD />,
  date: <DateD />,
  color: <ColorD />,
  tooltip: <TooltipD />,
  toast: <Button onClick={() => toaster.create({ title: "hello", duration: 60000 })}>toast</Button>,
};

// 高さ ?height の中身の途中に部品を置き、最後にボタンを置く
const height = Number(query.get("height") ?? 1200);
const body = (
  <>
    <div style={{ minHeight: height / 4 }}>上</div>
    {subs[query.get("sub") ?? ""]}
    <div style={{ minHeight: (height * 3) / 4 }}>下</div>
    <button data-last>最後</button>
  </>
);
// 中の候補より手前に描く指定があっても、候補が上に出るか
const overlap = <div style={{ position: "relative", zIndex: 60, marginTop: 8, height: 200, background: "#eee" }}>重なる</div>;
const open = !query.has("closed");
// 最初にフォーカスが当たるボタンに Tooltip が付いている
const first = (
  <Tooltip.Root openDelay={Number(query.get("delay") ?? 0)}>
    <Tooltip.Trigger>first</Tooltip.Trigger>
    <Tooltip.Content>説明</Tooltip.Content>
  </Tooltip.Root>
);
const onScroll = () => log("scroll");

const cases: Record<string, ReactNode> = {
  dialogTooltip: <Dialog.Root><Dialog.Trigger>open</Dialog.Trigger><Dialog.Content onScroll={onScroll}>{first}</Dialog.Content></Dialog.Root>,
  drawerTooltip: <Drawer.Root><Drawer.Trigger>open</Drawer.Trigger><Drawer.Content onScroll={onScroll}>{first}</Drawer.Content></Drawer.Root>,
  popoverTooltip: <Popover.Root><Popover.Trigger>open</Popover.Trigger><Popover.Content onScroll={onScroll}>{first}</Popover.Content></Popover.Root>,
  dialog: (
    <Dialog.Root defaultOpen={open}>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content><Dialog.Title>T</Dialog.Title>{body}</Dialog.Content>
    </Dialog.Root>
  ),
  // 上から読ませるために、見出しに最初のフォーカスを置く
  titleFocus: (
    <Dialog.Root>
      <Dialog.Trigger>open</Dialog.Trigger>
      <Dialog.Content><Dialog.Title tabIndex={0}>T</Dialog.Title>{body}</Dialog.Content>
    </Dialog.Root>
  ),
  nonmodal: (
    <Dialog.Root defaultOpen={open} modal={false}>
      <Dialog.Content><Dialog.Title>T</Dialog.Title>{body}</Dialog.Content>
    </Dialog.Root>
  ),
  alert: (
    <AlertDialog.Root defaultOpen>
      <AlertDialog.Content><AlertDialog.Title>T</AlertDialog.Title>{body}</AlertDialog.Content>
    </AlertDialog.Root>
  ),
  overlap: (
    <Dialog.Root defaultOpen>
      <Dialog.Content><Dialog.Title>T</Dialog.Title><SelectD />{overlap}</Dialog.Content>
    </Dialog.Root>
  ),
  drawer: (
    <Drawer.Root defaultOpen={open} {...(query.has("bottom") && { placement: "bottom" as const })}>
      <Drawer.Trigger>open</Drawer.Trigger>
      <Drawer.Content><Drawer.Title>T</Drawer.Title>{body}</Drawer.Content>
    </Drawer.Root>
  ),
  popover: (
    <Popover.Root defaultOpen={query.has("opened")}>
      <Popover.Trigger>open</Popover.Trigger>
      <Popover.Content>{query.has("arrow") && <Popover.Arrow />}<div style={{ width: 300 }}>{body}</div></Popover.Content>
    </Popover.Root>
  ),
  "hover-card": (
    <HoverCard.Root openDelay={0}>
      <HoverCard.Trigger>open</HoverCard.Trigger>
      <HoverCard.Content><div style={{ width: 300 }}>{body}</div></HoverCard.Content>
    </HoverCard.Root>
  ),
  command: <CommandD />,
};

export default function Page({ name }: { name: string }) {
  return <div style={{ paddingTop: Number(query.get("top") ?? 0) }}>{cases[name]}<Toaster /></div>;
}

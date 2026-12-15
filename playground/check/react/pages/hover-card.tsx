// HoverCard。?placement=top-start などで出す場所を変える
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { HoverCard } from "@/components/ui/hover-card";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import SelectD from "@/screens/docs/components/demos/select/basic";
import { log } from "../log";

type RootProps = ComponentProps<typeof HoverCard.Root>;
const query = new URLSearchParams(location.search);
const positioning = {
  placement: query.get("placement") ?? "bottom",
} as RootProps["positioning"];

type CardProps = RootProps & { name?: string; trigger?: ReactNode };
function Card({
  name = "a",
  trigger = <Button>{name}</Button>,
  children = "card",
  ...props
}: CardProps) {
  return (
    <HoverCard.Root
      positioning={positioning}
      onOpenChange={(d) => log(`${name}:${d.open}`)}
      {...props}
    >
      <HoverCard.Trigger asChild>{trigger}</HoverCard.Trigger>
      <HoverCard.Content className="w-64">{children}</HoverCard.Content>
    </HoverCard.Root>
  );
}

// 外のキーで開く、断る、無効にする、開いたまま外す
function Controlled() {
  const [open, set] = useState(false);
  const [lock, setLock] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [shown, setShown] = useState(true);
  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "s") set(true);
        if (event.key === "c") set(false);
        if (event.key === "l") setLock(!lock);
        if (event.key === "d") setDisabled(!disabled);
        if (event.key === "x") setShown(!shown);
      }}
    >
      <Input aria-label="keys" />
      <div style={{ margin: 100 }}>
        {shown && (
          <Card
            open={open}
            disabled={disabled}
            onOpenChange={(d) => {
              log(`req:${d.open}`);
              if (!lock) set(d.open);
            }}
          />
        )}
      </div>
    </div>
  );
}

const inCard = (
  <>
    <Button onClick={() => log("first")}>first</Button>
    <Button onClick={() => log("last")}>last</Button>
  </>
);
const cases: Record<string, ReactNode> = {
  basic: (
    <>
      <Input aria-label="before" />
      <div style={{ margin: "150px 300px" }}>
        <Card>{inCard}</Card>
      </div>
      <Button>after</Button>
    </>
  ),
  group: (
    <div style={{ display: "flex", gap: 4 }}>
      <Card name="a" />
      <Card name="b" />
    </div>
  ),
  controlled: <Controlled />,
  defaultOpen: <Card defaultOpen />,
  instant: <Card openDelay={0} closeDelay={0} />,
  link: (
    <>
      <Input aria-label="before" />
      <Card trigger={<a href="#x">a</a>} />
    </>
  ),
  select: (
    <Card>
      <SelectD />
    </Card>
  ),
  tooltip: (
    <Card>
      <Tooltip.Root onOpenChange={(d) => log("tip:" + d.open)}>
        <Tooltip.Trigger asChild>
          <Button>first</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>tip</Tooltip.Content>
      </Tooltip.Root>
    </Card>
  ),
  popover: (
    <Card>
      <Popover.Root onOpenChange={(d) => log("popover:" + d.open)}>
        <Popover.Trigger asChild>
          <Button>first</Button>
        </Popover.Trigger>
        <Popover.Content>
          <Input aria-label="inner" />
        </Popover.Content>
      </Popover.Root>
    </Card>
  ),
  dialogInCard: (
    <Card>
      <Dialog.Root onOpenChange={(d) => log("dialog:" + d.open)}>
        <Dialog.Trigger asChild>
          <Button>first</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <Input aria-label="inner" />
        </Dialog.Content>
      </Dialog.Root>
    </Card>
  ),
  inDialog: (
    <Dialog.Root onOpenChange={(d) => log("dialog:" + d.open)}>
      <Dialog.Trigger asChild>
        <Button>open</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Input aria-label="name" />
        <Card />
      </Dialog.Content>
    </Dialog.Root>
  ),
  inDrawer: (
    <Drawer.Root onOpenChange={(d: { open: boolean }) => log("drawer:" + d.open)}>
      <Drawer.Trigger asChild>
        <Button>open</Button>
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Title>T</Drawer.Title>
        <Input aria-label="name" />
        <Card />
      </Drawer.Content>
    </Drawer.Root>
  ),
  arrow: (
    <div style={{ margin: "200px 400px" }}>
      <Card defaultOpen>
        <HoverCard.Arrow>
          {/* 変更前は、矢印を ArrowTip で描く */}
          {"ArrowTip" in HoverCard && <OldTip />}
        </HoverCard.Arrow>
        card
      </Card>
    </div>
  ),
};
function OldTip() {
  const ArrowTip = (HoverCard as unknown as { ArrowTip: () => ReactNode })
    .ArrowTip;
  return <ArrowTip />;
}
export default function Page({ name }: { name: string }) {
  return cases[name];
}

// Tooltip。?placement=top-start などで出す場所を変える
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { Tooltip } from "@/components/ui/tooltip";
import { log } from "../log";

type RootProps = ComponentProps<typeof Tooltip.Root>;
const query = new URLSearchParams(location.search);
const positioning = {
  placement: query.get("placement") ?? "bottom",
} as RootProps["positioning"];

type TipProps = RootProps & { name?: string; trigger?: ReactNode };
function Tip({
  name = "a",
  trigger = <Button>{name}</Button>,
  ...props
}: TipProps) {
  return (
    <Tooltip.Root
      positioning={positioning}
      onOpenChange={(d) => log(`${name}:${d.open}`)}
      {...props}
    >
      <Tooltip.Trigger asChild>{trigger}</Tooltip.Trigger>
      <Tooltip.Content data-testid={`tip ${name}`}>
        {`tip ${name}`}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

// 外のボタンで開く、断る、無効にする、開いたまま外す。待っている間に描き直す
function Controlled() {
  const [open, set] = useState(false);
  const [lock, setLock] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [shown, setShown] = useState(true);
  const [count, setCount] = useState(0);
  return (
    <div
      onKeyDown={(event) => {
        if (event.key === "s") set(true);
        if (event.key === "c") set(false);
        if (event.key === "l") setLock(!lock);
        if (event.key === "d") setDisabled(!disabled);
        if (event.key === "x") setShown(!shown);
        if (event.key === "r") setCount(count + 1);
      }}
    >
      <Input aria-label="keys" />
      <div style={{ margin: 100 }}>
        {shown && (
          <Tip
            open={open}
            disabled={disabled}
            onOpenChange={(d) => {
              log(`req${count}:${d.open}`);
              if (!lock) set(d.open);
            }}
          />
        )}
      </div>
    </div>
  );
}

const cases: Record<string, ReactNode> = {
  basic: (
    <>
      <Input aria-label="before" />
      <div style={{ margin: "150px 300px" }}>
        <Tip />
      </div>
      <Button>after</Button>
    </>
  ),
  group: (
    <div style={{ display: "flex", gap: 4 }}>
      <Tip name="a" />
      <Tip name="b" />
      <Tip name="c" openDelay={0} closeDelay={0} />
    </div>
  ),
  controlled: <Controlled />,
  defaultOpen: <Tip defaultOpen />,
  disabled: <Tip disabled />,
  // 文の中。<p> の中に置いても、HTML が壊れない
  text: (
    <p style={{ width: 200 }}>
      これは
      <Tip
        trigger={
          <button type="button" style={{ textDecoration: "underline" }}>
            用語
          </button>
        }
      />
      の説明です。
    </p>
  ),
  input: <Tip trigger={<Input aria-label="name" />} />,
  form: (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        log("submit");
      }}
    >
      <Tooltip.Root>
        <Tooltip.Trigger onClick={() => log("click")}>plain</Tooltip.Trigger>
        <Tooltip.Content>T</Tooltip.Content>
      </Tooltip.Root>
    </form>
  ),
  scroll: (
    <div
      data-testid="box"
      style={{ height: 120, width: 300, overflow: "auto", marginTop: 100 }}
    >
      <div style={{ height: 600, paddingTop: 40 }}>
        <Tip />
      </div>
    </div>
  ),
  popover: (
    <Popover.Root onOpenChange={(d) => log("popover:" + d.open)}>
      <Tooltip.Root
        positioning={{ placement: "top" }}
        onOpenChange={(d) => log("a:" + d.open)}
      >
        <Tooltip.Trigger asChild>
          <Popover.Trigger asChild>
            <Button>a</Button>
          </Popover.Trigger>
        </Tooltip.Trigger>
        <Tooltip.Content data-testid="tip a">tip a</Tooltip.Content>
      </Tooltip.Root>
      <Popover.Content>
        <Input aria-label="inner" />
      </Popover.Content>
    </Popover.Root>
  ),
  inDialog: (
    <Dialog.Root onOpenChange={(d) => log("dialog:" + d.open)}>
      <Dialog.Trigger asChild>
        <Button>open</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Tip />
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
        <Tip />
      </Drawer.Content>
    </Drawer.Root>
  ),
  // 閉じると、Tooltip の付いたボタンへフォーカスが戻る
  onDialogTrigger: (
    <Dialog.Root onOpenChange={(d) => log("dialog:" + d.open)}>
      <Tip
        trigger={
          <Dialog.Trigger asChild>
            <Button>a</Button>
          </Dialog.Trigger>
        }
      />
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Dialog.CloseTrigger asChild>
          <Button>close</Button>
        </Dialog.CloseTrigger>
      </Dialog.Content>
    </Dialog.Root>
  ),
  arrow: (
    <div style={{ margin: "200px 400px" }}>
      <Tooltip.Root positioning={positioning} defaultOpen>
        <Tooltip.Trigger asChild>
          <Button>a</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>
          <Tooltip.Arrow>
            {/* 変更前は、矢印を ArrowTip で描く */}
            {"ArrowTip" in Tooltip && <OldTip />}
          </Tooltip.Arrow>
          Move to trash
        </Tooltip.Content>
      </Tooltip.Root>
    </div>
  ),
};
function OldTip() {
  const ArrowTip = (Tooltip as unknown as { ArrowTip: () => ReactNode })
    .ArrowTip;
  return <ArrowTip />;
}
export default function Page({ name }: { name: string }) {
  return cases[name];
}

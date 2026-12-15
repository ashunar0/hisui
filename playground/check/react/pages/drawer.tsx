// Drawer。?placement=left などで出す辺を変える。?nonmodal で非モーダルになる
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import { Toaster, toaster } from "@/components/ui/toast";
import ComboboxD from "@/screens/docs/components/demos/combobox/basic";
import MenuD from "@/screens/docs/components/demos/menu/basic";
import SelectD from "@/screens/docs/components/demos/select/basic";
import { log } from "../log";

const query = new URLSearchParams(location.search);
const placement = query.get("placement") ?? "right";
// 変更前は swipeDirection で指定する
const swipe = { right: "end", left: "start", top: "down", bottom: "up" };
const side = {
  placement,
  swipeDirection: swipe[placement as keyof typeof swipe],
} as object;

type BoxProps = ComponentProps<typeof Drawer.Root> & { name?: string };
function Box({ name = "d", children, ...props }: BoxProps) {
  return (
    <Drawer.Root
      {...side}
      modal={!query.has("nonmodal")}
      onOpenChange={(d: { open: boolean }) => log(`${name}:${d.open}`)}
      {...props}
    >
      <Drawer.Trigger asChild>
        <Button>{`open ${name}`}</Button>
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Title>T</Drawer.Title>
        <Drawer.Description>D</Drawer.Description>
        {children}
        <Drawer.CloseTrigger asChild>
          <Button>{`close ${name}`}</Button>
        </Drawer.CloseTrigger>
      </Drawer.Content>
    </Drawer.Root>
  );
}

// 外のボタンで開く、断る、描き直す、開いたまま外す
function Controlled() {
  const [open, set] = useState(false);
  const [lock, setLock] = useState(false);
  const [shown, setShown] = useState(true);
  const [count, setCount] = useState(0);
  return (
    <>
      <Button onClick={() => set(true)}>set true</Button>
      <span data-testid="state">{`${open} ${lock} ${count}`}</span>
      {shown && (
        <Box
          open={open}
          onOpenChange={(d: { open: boolean }) => {
            log("req:" + d.open);
            if (!lock) set(d.open);
          }}
        >
          <Input aria-label="name" />
          <Button onClick={() => setCount(count + 1)}>rerender</Button>
          <Button onClick={() => setLock(!lock)}>lock</Button>
          <Button onClick={() => set(false)}>set false</Button>
          <Button onClick={() => setShown(false)}>remove</Button>
        </Box>
      )}
    </>
  );
}

function Mounted() {
  const [shown, setShown] = useState(false);
  return (
    <>
      <Button onClick={() => setShown(!shown)}>mount</Button>
      {shown && (
        <Box defaultOpen>
          <Button onClick={() => setShown(false)}>remove</Button>
        </Box>
      )}
    </>
  );
}

// 中の Dialog を開いたまま、外側の Drawer だけをページの側から閉じる
function OuterOnly() {
  const [open, set] = useState(false);
  return (
    <>
      <Button onClick={() => set(true)}>set true</Button>
      <Box open={open} onOpenChange={(d: { open: boolean }) => set(d.open)}>
        <Dialog.Root
          closedby="none"
          onOpenChange={(d) => log("dialog:" + d.open)}
        >
          <Dialog.Trigger asChild>
            <Button>open dialog</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>T</Dialog.Title>
            <Button onClick={() => set(false)}>close outer</Button>
          </Dialog.Content>
        </Dialog.Root>
      </Box>
      <Button onClick={() => log("after")}>after</Button>
    </>
  );
}

const toast = () => toaster.create({ title: "hello", duration: 60000 });
const cases: Record<string, ReactNode> = {
  outerOnly: <OuterOnly />,
  toast: (
    <>
      <Box>
        <Button onClick={toast}>toast</Button>
      </Box>
      <Button onClick={() => log("after")}>after</Button>
      <Toaster />
    </>
  ),
  basic: (
    <>
      <Box>
        <Input aria-label="name" />
      </Box>
      <Button onClick={() => log("after")}>after</Button>
    </>
  ),
  controlled: <Controlled />,
  mounted: <Mounted />,
  nested: (
    <Box>
      <Box name="inner" />
    </Box>
  ),
  // Dialog の中身に置いた Drawer.CloseTrigger は、Dialog ではなく Drawer を閉じる
  withDialog: (
    <Box>
      <Dialog.Root onOpenChange={(d) => log("dialog:" + d.open)}>
        <Dialog.Trigger asChild>
          <Button>open dialog</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <Drawer.CloseTrigger asChild>
            <Button>close both</Button>
          </Drawer.CloseTrigger>
        </Dialog.Content>
      </Dialog.Root>
    </Box>
  ),
  inDialog: (
    <Dialog.Root defaultOpen onOpenChange={(d) => log("dialog:" + d.open)}>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Box>
          <Input aria-label="name" />
        </Box>
      </Dialog.Content>
    </Dialog.Root>
  ),
  select: <Box><SelectD /></Box>,
  combobox: <Box><ComboboxD /></Box>,
  menu: <Box><MenuD /></Box>,
  popover: (
    <Box>
      <Popover.Root onOpenChange={(d) => log("popover:" + d.open)}>
        <Popover.Trigger asChild>
          <Button>open popover</Button>
        </Popover.Trigger>
        <Popover.Content>
          <Input aria-label="inner" />
        </Popover.Content>
      </Popover.Root>
    </Box>
  ),
};
export default function Page({ name }: { name: string }) {
  return cases[name];
}

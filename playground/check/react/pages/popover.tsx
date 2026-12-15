// Popover。?placement=top-start などで出す場所を変える
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Popover } from "@/components/ui/popover";
import ComboboxD from "@/screens/docs/components/demos/combobox/basic";
import MenuD from "@/screens/docs/components/demos/menu/basic";
import SelectD from "@/screens/docs/components/demos/select/basic";
import TagsD from "@/screens/docs/components/demos/tags-input/max-counter";
import { log } from "../log";

type Placement = NonNullable<
  NonNullable<Parameters<typeof Popover.Root>[0]["positioning"]>["placement"]
>;
const query = new URLSearchParams(location.search);
const placement = query.get("placement") as Placement | null;

type BoxProps = Parameters<typeof Popover.Root>[0] & {
  name?: string;
  trigger?: ReactNode;
};
function Box({
  name = "p",
  trigger = <Button>open</Button>,
  children,
  ...props
}: BoxProps) {
  return (
    <Popover.Root
      positioning={placement ? { placement } : undefined}
      onOpenChange={(d) => log(`${name}:${d.open}`)}
      {...props}
    >
      <Popover.Trigger asChild>{trigger}</Popover.Trigger>
      <Popover.Content className="w-64">
        <Popover.Arrow />
        <Popover.Title>T</Popover.Title>
        <Popover.Description>D</Popover.Description>
        {children}
      </Popover.Content>
    </Popover.Root>
  );
}

const Close = ({ children = "close" }: { children?: ReactNode }) => (
  <Popover.CloseTrigger asChild>
    <Button>{children}</Button>
  </Popover.CloseTrigger>
);

function Basic() {
  return (
    <>
      <Input aria-label="before" />
      <div style={{ margin: "200px 300px" }}>
        <Box>
          <Input aria-label="name" />
          <Close />
        </Box>
      </div>
      <Button onClick={() => log("after")}>after</Button>
    </>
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
      <Button onClick={() => setCount(count + 1)}>rerender</Button>
      <span data-testid="state">{`${open} ${lock}`}</span>
      {shown && (
        <Box
          open={open}
          onOpenChange={(d) => {
            log("req:" + d.open);
            if (!lock) set(d.open);
          }}
        >
          <Input aria-label="name" />
          <Button onClick={() => setLock(!lock)}>lock</Button>
          <Button onClick={() => set(false)}>set false</Button>
          <Button onClick={() => setShown(false)}>remove</Button>
          <Close />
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

function Form() {
  return (
    <Box>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          log("submit");
        }}
      >
        <Input aria-label="name" />
        <Popover.CloseTrigger asChild>
          <Button type="submit">save</Button>
        </Popover.CloseTrigger>
      </form>
    </Box>
  );
}

// 利用側の preventDefault で、開閉を止める
function Prevented() {
  return (
    <Popover.Root onOpenChange={(d) => log("p:" + d.open)}>
      <Popover.Trigger onClick={(event) => event.preventDefault()}>
        open
      </Popover.Trigger>
      <Popover.Content>T</Popover.Content>
    </Popover.Root>
  );
}

// 閉じるのと同時に Dialog を開く
function ToDialog() {
  return (
    <Dialog.Root onOpenChange={(d) => log("dialog:" + d.open)}>
      <Box>
        <Popover.CloseTrigger asChild>
          <Dialog.Trigger asChild>
            <Button>to dialog</Button>
          </Dialog.Trigger>
        </Popover.CloseTrigger>
      </Box>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Dialog.CloseTrigger asChild>
          <Button>close dialog</Button>
        </Dialog.CloseTrigger>
      </Dialog.Content>
    </Dialog.Root>
  );
}

// 閉じるボタンを使わずに、外にある Dialog を開く
function OpenDialog() {
  const [open, set] = useState(false);
  return (
    <>
      <Box>
        <Button onClick={() => set(true)}>open dialog</Button>
      </Box>
      <Dialog.Root open={open} onOpenChange={(d) => set(d.open)}>
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <Dialog.CloseTrigger asChild>
            <Button>close dialog</Button>
          </Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}

function Anchored() {
  return (
    <Popover.Root onOpenChange={(d) => log("p:" + d.open)}>
      <Popover.Trigger asChild>
        <Button>open</Button>
      </Popover.Trigger>
      <Popover.Anchor style={{ margin: "40px 300px", width: 200 }}>
        anchor
      </Popover.Anchor>
      <Popover.Content>T</Popover.Content>
    </Popover.Root>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  controlled: <Controlled />,
  mounted: <Mounted />,
  form: <Form />,
  prevented: <Prevented />,
  toDialog: <ToDialog />,
  openDialog: <OpenDialog />,
  anchor: <Anchored />,
  div: <Box trigger={<div tabIndex={0}>open</div>} />,
  noFocusable: <Box />,
  nested: (
    <Box>
      <Box name="inner" trigger={<Button>open inner</Button>}>
        <Close>close inner</Close>
      </Box>
    </Box>
  ),
  inDialog: (
    <Dialog.Root defaultOpen onOpenChange={(d) => log("dialog:" + d.open)}>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Box>
          <Input aria-label="name" />
          <SelectD />
        </Box>
      </Dialog.Content>
    </Dialog.Root>
  ),
  inDrawer: (
    <Drawer.Root defaultOpen onOpenChange={(d) => log("drawer:" + d.open)}>
      <Drawer.Content>
        <Drawer.Title>T</Drawer.Title>
        <Box>
          <Input aria-label="name" />
        </Box>
      </Drawer.Content>
    </Drawer.Root>
  ),
  select: <Box><SelectD /></Box>,
  combobox: <Box><ComboboxD /></Box>,
  tags: <Box><TagsD /></Box>,
  menu: <Box><MenuD /></Box>,
};
export default function Page({ name }: { name: string }) {
  return cases[name];
}

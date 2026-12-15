// Dialog。?nonmodal で非モーダルになる
import { useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster, toaster } from "@/components/ui/toast";
import SelectD from "@/screens/docs/components/demos/select/basic";
import ComboboxD from "@/screens/docs/components/demos/combobox/basic";
import MenuD from "@/screens/docs/components/demos/menu/basic";
import PopoverD from "@/screens/docs/components/demos/popover/basic";
import DateD from "@/screens/docs/components/demos/date-picker/basic";
import ColorD from "@/screens/docs/components/demos/color-picker/full";
import DrawerD from "@/screens/docs/components/demos/drawer/basic";
import TooltipD from "@/screens/docs/components/demos/tooltip/basic";
import TagsD from "@/screens/docs/components/demos/tags-input/max-counter";
import CommandD from "@/screens/docs/components/demos/command/dialog";
import { log } from "../log";
const subs: Record<string, () => ReactNode> = {
  select: SelectD,
  combobox: ComboboxD,
  menu: MenuD,
  popover: PopoverD,
  date: DateD,
  color: ColorD,
  drawer: DrawerD,
  tooltip: TooltipD,
  tags: TagsD,
};
function WithSub({ name, modal }: { name: string; modal?: boolean }) {
  const Sub = subs[name]!;
  return (
    <Dialog.Root modal={modal} onOpenChange={(d) => log("dialog:" + d.open)}>
      <Dialog.Trigger asChild>
        <Button>open</Button>
      </Dialog.Trigger>
      <Dialog.Content className="top-10 mt-0">
        <Dialog.Title>T</Dialog.Title>
        <Dialog.Description>D</Dialog.Description>
        <Sub />
        <Dialog.CloseTrigger asChild>
          <Button>close</Button>
        </Dialog.CloseTrigger>
      </Dialog.Content>
    </Dialog.Root>
  );
}
const toast = () =>
  toaster.create({ title: "hello", duration: 60000, type: "info" });
function ToastCase() {
  return (
    <>
      <Button onClick={toast}>toast outside</Button>
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <Button>open</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <Button onClick={toast}>toast inside</Button>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button>open2</Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>T2</Dialog.Title>
              <Button onClick={toast}>toast inner</Button>
              <Dialog.CloseTrigger asChild>
                <Button>close2</Button>
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Root>
          <Dialog.CloseTrigger asChild>
            <Button onClick={toast}>close</Button>
          </Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
function Controlled() {
  const [open, set] = useState(false);
  const [lock, setLock] = useState(false);
  const [shown, setShown] = useState(true);
  return (
    <>
      <Button onClick={() => set(true)}>open</Button>
      <span id="state">{String(open)}</span>
      {shown && (
        <Dialog.Root
          open={open}
          onOpenChange={(d) => {
            log("req:" + d.open);
            if (!lock) set(d.open);
          }}
        >
          <Dialog.Content>
            <Dialog.Title>T</Dialog.Title>
            <Input aria-label="name" />
            <Button onClick={() => setLock(!lock)}>lock</Button>
            <Button
              onClick={() => {
                toast();
                setShown(false);
              }}
            >
              remove
            </Button>
            <Button onClick={() => set(false)}>set false</Button>
            <Dialog.CloseTrigger asChild>
              <Button>close</Button>
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Root>
      )}
    </>
  );
}
function Mounted() {
  const [s, set] = useState(false);
  return (
    <>
      <Button onClick={() => set(true)}>open</Button>
      {s && (
        <Dialog.Root defaultOpen onOpenChange={(d) => log("m:" + d.open)}>
          <Dialog.Content>
            <Dialog.Title>T</Dialog.Title>
            <Button onClick={() => set(false)}>remove</Button>
          </Dialog.Content>
        </Dialog.Root>
      )}
    </>
  );
}
function Alert() {
  return (
    <AlertDialog.Root onOpenChange={(d) => log("a:" + d.open)}>
      <AlertDialog.Trigger asChild>
        <Button>open</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content id="own-id">
        <AlertDialog.Title>T</AlertDialog.Title>
        <Button>delete</Button>
        <AlertDialog.CloseTrigger asChild>
          <Button>close</Button>
        </AlertDialog.CloseTrigger>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
function FormCase() {
  return (
    <Dialog.Root onOpenChange={(d) => log("f:" + d.open)}>
      <Dialog.Trigger asChild>
        <Button>open</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <form method="dialog">
          <Input aria-label="name" />
          <input type="file" aria-label="file" />
          <Button type="submit">save</Button>
          <Dialog.CloseTrigger asChild>
            <Button type="submit">close</Button>
          </Dialog.CloseTrigger>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  );
}
function FormRe() {
  const [n, set] = useState(0);
  const [open, setO] = useState(false);
  const [refuse, setR] = useState(false);
  return (
    <>
      <Button onClick={() => setO(true)}>open</Button>
      <Dialog.Root
        open={open}
        onOpenChange={(d) => {
          log("r:" + d.open);
          if (!refuse) setO(d.open);
        }}
      >
        <Dialog.Content>
          <Dialog.Title>T{n}</Dialog.Title>
          <Button onClick={() => setR(!refuse)}>refuse</Button>
          <form method="dialog" onSubmit={() => set(n + 1)}>
            <Button type="submit">save</Button>
          </form>
        </Dialog.Content>
      </Dialog.Root>
      <Button onClick={() => set(n + 1)}>rerender</Button>
    </>
  );
}
function Dyn() {
  const [m, set] = useState<"any" | "none">("any");
  const [veto, setVeto] = useState(false);
  return (
    <Dialog.Root closedby={m} onOpenChange={(d) => log("y:" + d.open)}>
      <Dialog.Trigger asChild>
        <Button>open</Button>
      </Dialog.Trigger>
      <Dialog.Content
        onCancel={(e) => {
          if (veto) e.preventDefault();
        }}
      >
        <Dialog.Title>T</Dialog.Title>
        <Button onClick={() => set(m === "any" ? "none" : "any")}>
          toggle closedby
        </Button>
        <Button onClick={() => setVeto(!veto)}>toggle veto</Button>
        <Dialog.CloseTrigger asChild>
          <Button>close</Button>
        </Dialog.CloseTrigger>
      </Dialog.Content>
    </Dialog.Root>
  );
}
// 中の Dialog を開いたまま、外側だけをページの側から閉じる、または <form method="dialog"> で閉じる
function OuterOnly() {
  const [open, set] = useState(false);
  return (
    <>
      <Button onClick={() => set(true)}>open</Button>
      <Dialog.Root
        open={open}
        onOpenChange={(d) => {
          log("outer:" + d.open);
          set(d.open);
        }}
      >
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <form method="dialog" id="outer-form" />
          <Dialog.Root
            closedby="none"
            onOpenChange={(d) => log("inner:" + d.open)}
          >
            <Dialog.Trigger asChild>
              <Button>open2</Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>T2</Dialog.Title>
              <Button onClick={() => set(false)}>close outer</Button>
              <button type="submit" form="outer-form">
                submit outer
              </button>
              <Dialog.Root onOpenChange={(d) => log("third:" + d.open)}>
                <Dialog.Trigger asChild>
                  <Button>open3</Button>
                </Dialog.Trigger>
                <Dialog.Content>
                  <Dialog.Title>T3</Dialog.Title>
                  <Button onClick={() => set(false)}>close all</Button>
                </Dialog.Content>
              </Dialog.Root>
            </Dialog.Content>
          </Dialog.Root>
        </Dialog.Content>
      </Dialog.Root>
      <Button onClick={() => log("after")}>after</Button>
    </>
  );
}
// 中の Dialog を open で制御し、閉じる頼みを断る。外側と一緒に閉じたあとも open は true のまま
function InnerKept({ first = false }: { first?: boolean }) {
  const [open, set] = useState(first);
  const [keep, setKeep] = useState(true);
  return (
    <>
      <Dialog.Root onOpenChange={(d) => log("outer:" + d.open)}>
        <Dialog.Trigger asChild>
          <Button>open</Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <form method="dialog" id="outer-form" />
          <Dialog.Root
            open={open}
            onOpenChange={(d) => {
              log("inner:" + d.open);
              if (d.open || !keep) set(d.open);
            }}
          >
            <Dialog.Trigger asChild>
              <Button>open2</Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>T2</Dialog.Title>
              <button type="submit" form="outer-form">
                submit outer
              </button>
              <Button onClick={() => setKeep(false)}>allow</Button>
              <Dialog.CloseTrigger asChild>
                <Button>close2</Button>
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Root>
        </Dialog.Content>
      </Dialog.Root>
      <Button onClick={() => log("after")}>after</Button>
    </>
  );
}
// 重ねて開いたまま、両方を一度に外す
function NestedRemoved() {
  const [shown, set] = useState(true);
  return (
    <>
      <Button id="opener" onClick={() => document.getElementById("real")!.click()}>
        open
      </Button>
      {shown && <NestedPair onRemove={() => set(false)} />}
    </>
  );
}
function NestedPair({ onRemove }: { onRemove: () => void }) {
  const [open, set] = useState(false);
  return (
    <>
      <button id="real" hidden onClick={() => set(true)} />
      <Dialog.Root open={open} onOpenChange={(d) => set(d.open)}>
        <Dialog.Content>
          <Dialog.Title>T</Dialog.Title>
          <Dialog.Root>
            <Dialog.Trigger asChild>
              <Button>open2</Button>
            </Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Title>T2</Dialog.Title>
              <Button onClick={onRemove}>remove</Button>
            </Dialog.Content>
          </Dialog.Root>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
const q = new URLSearchParams(location.search);
const cases: Record<string, ReactNode> = {
  toast: <ToastCase />,
  outerOnly: <OuterOnly />,
  innerKept: <InnerKept />,
  innerFirst: <InnerKept first />,
  nestedRemoved: <NestedRemoved />,
  controlled: <Controlled />,
  mounted: <Mounted />,
  alert: <Alert />,
  form: <FormCase />,
  dyn: <Dyn />,
  formre: <FormRe />,
  command: <CommandD />,
  initial: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Input aria-label="name" />
      </Dialog.Content>
    </Dialog.Root>
  ),
};
export default function Page({ name }: { name: string }) {
  return (
    <>
      {cases[name] ?? (
        <WithSub name={name} modal={q.has("nonmodal") ? false : undefined} />
      )}
      <Toaster />
    </>
  );
}

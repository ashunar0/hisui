// 部品をまたぐ決まり。ref の後片付け、asChild で渡したボタンの preventDefault、フォームのリセット、Field の readOnly
import { useState, type ComponentProps, type ReactNode } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Clipboard } from "@/components/ui/clipboard";
import { Dialog } from "@/components/ui/dialog";
import { Drawer } from "@/components/ui/drawer";
import { Editable } from "@/components/ui/editable";
import { Field } from "@/components/ui/field";
import { FileUpload } from "@/components/ui/file-upload";
import { HoverCard } from "@/components/ui/hover-card";
import { NumberInput } from "@/components/ui/number-input";
import { PinInput } from "@/components/ui/pin-input";
import { Popover } from "@/components/ui/popover";
import { RadioGroup } from "@/components/ui/radio-group";
import { RatingGroup } from "@/components/ui/rating-group";
import { SegmentGroup } from "@/components/ui/segment-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Toaster, toaster } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip";
import { log } from "../log";
import { checkedAtFirst } from "../runtime";

// React 19 の、後片付けを返す ref
const tracked = (name: string) => (node: Element | null) => {
  log(`${name}:${node ? "付いた" : "null"}`);
  return () => log(`${name}:後片付け`);
};

function Refs() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <Button onClick={() => setShown(false)}>外す</Button>
      {shown && (
        <>
          <Dialog.Root><Dialog.Content ref={tracked("dialog")} /></Dialog.Root>
          <Drawer.Root><Drawer.Content ref={tracked("drawer")} /></Drawer.Root>
          <Popover.Root><Popover.Content ref={tracked("popover")} /></Popover.Root>
          <Tooltip.Root><Tooltip.Content ref={tracked("tooltip")} /></Tooltip.Root>
          <HoverCard.Root><HoverCard.Content ref={tracked("hover-card")} /></HoverCard.Root>
          <Editable.Root ref={tracked("editable")} />
          <FileUpload.Root><FileUpload.HiddenInput ref={tracked("file-upload")} /></FileUpload.Root>
          <Checkbox.Root><Checkbox.Control ref={tracked("checkbox")} /></Checkbox.Root>
        </>
      )}
    </>
  );
}

const prevent = (name: string) => (event: { preventDefault: () => void }) => {
  log(name);
  event.preventDefault();
};

function Controlled() {
  const [number, setNumber] = useState("5");
  const [slider, setSlider] = useState([30]);
  const [pin, setPin] = useState("12");
  const [text, setText] = useState("はじめ");
  return (
    <form>
      <NumberInput.Root value={number} onValueChange={(d) => setNumber(d.value)}>
        <NumberInput.Input aria-label="number" />
      </NumberInput.Root>
      <Slider.Root value={slider} onValueChange={(d) => setSlider(d.value)}>
        <Slider.Control><Slider.Thumb aria-label="slider" /></Slider.Control>
      </Slider.Root>
      <PinInput.Root count={4} value={pin} onValueChange={(d) => setPin(Array.isArray(d.value) ? d.value.join("") : d.value)}>
        <PinInput.Control><PinInput.Input aria-label="pin" /></PinInput.Control>
      </PinInput.Root>
      <Editable.Root value={text} onValueChange={(d) => setText(d.value)}>
        <Editable.Preview /><Editable.Input aria-label="editable" />
      </Editable.Root>
      <output>{[number, slider, pin, text].join(" / ")}</output>
      <Button onClick={() => { setNumber("7"); setSlider([70]); setPin("9876"); setText("あと"); }}>変える</Button>
      <Button type="reset">リセット</Button>
    </form>
  );
}

function CopyCount() {
  const [count, setCount] = useState(0);
  return (
    <Clipboard.Root value="a" timeout={600} onStatusChange={(d) => log(`${d.copied}:${count}`)}>
      <Clipboard.Trigger />
      <Button onClick={() => setCount(count + 1)}>数える</Button>
    </Clipboard.Root>
  );
}

// 中のモーダルの Dialog を開いたまま、外側の Popover だけをページの側から閉じる
function DialogInPopover() {
  const [open, set] = useState(false);
  return (
    <>
      <Popover.Root open={open} onOpenChange={(d) => { log(`popover:${d.open}`); set(d.open); }}>
        <Popover.Trigger asChild><Button>popover</Button></Popover.Trigger>
        <Popover.Content>
          <Dialog.Root onOpenChange={(d) => log(`dialog:${d.open}`)}>
            <Dialog.Trigger asChild><Button>dialog</Button></Dialog.Trigger>
            <Dialog.Content><Button onClick={() => set(false)}>外側を閉じる</Button></Dialog.Content>
          </Dialog.Root>
        </Popover.Content>
      </Popover.Root>
      <Button onClick={() => log("after")}>after</Button>
    </>
  );
}

// 読み取り専用のときに 1 度押してから、読み取り専用をやめる
function Unlock() {
  const [readOnly, set] = useState(true);
  const [on, setOn] = useState(false);
  return (
    <Field.Root readOnly={readOnly}>
      <Checkbox.Root><Checkbox.Control checked={on} onChange={(event) => { log("c"); setOn(event.target.checked); }} /><Checkbox.Label>a</Checkbox.Label></Checkbox.Root>
      <Checkbox.Root><Checkbox.Control onChange={() => log("u")} /><Checkbox.Label>b</Checkbox.Label></Checkbox.Root>
      <RadioGroup.Root defaultValue="x" aria-label="g" onChange={(event) => log("target" in event ? event.target.value : "")}>
        {["x", "y"].map((value) => (
          <RadioGroup.Item key={value} value={value}><RadioGroup.ItemControl /><RadioGroup.ItemText>{value}</RadioGroup.ItemText></RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <Button onClick={() => set(false)}>編集</Button>
    </Field.Root>
  );
}

const choices = (Group: typeof RadioGroup | typeof SegmentGroup) => (
  <Group.Root defaultValue="a" aria-label="g">
    {["a", "b"].map((value) => (
      <Group.Item key={value} value={value}>
        {"ItemControl" in Group && <Group.ItemControl onChange={() => log(`radio:${value}`)} />}
        <Group.ItemText>{value}</Group.ItemText>
      </Group.Item>
    ))}
  </Group.Root>
);

// 受け取った props を、自分の className の後ろに広げる部品（lucide のアイコンなど）
const Own = (props: ComponentProps<"i">) => <i data-own className="own" {...props} />;

const cases: Record<string, ReactNode> = {
  slotClass: (
    <>
      <Button asChild><Own /></Button>
      <Button asChild className={undefined}><Own /></Button>
      <Button asChild className="a p-2"><Own className="b p-4" /></Button>
    </>
  ),
  refs: <Refs />,
  prevented: (
    <>
      <Popover.Root>
        <Popover.Trigger asChild><Button onClick={prevent("popover")}>popover</Button></Popover.Trigger>
        <Popover.Content>p</Popover.Content>
      </Popover.Root>
      <Dialog.Root>
        <Dialog.Trigger asChild><Button onClick={prevent("dialog")}>dialog</Button></Dialog.Trigger>
        <Dialog.Content>d</Dialog.Content>
      </Dialog.Root>
      <Dialog.Root modal={false}>
        <Dialog.Trigger asChild><Button onClick={prevent("nonmodal")}>nonmodal</Button></Dialog.Trigger>
        <Dialog.Content>n</Dialog.Content>
      </Dialog.Root>
    </>
  ),
  reset: <Controlled />,
  copy: <CopyCount />,
  dialogInPopover: <DialogInPopover />,
  unlock: <Unlock />,
  dialogInCard: (
    <HoverCard.Root>
      <HoverCard.Trigger asChild><Button>card</Button></HoverCard.Trigger>
      <HoverCard.Content>
        <Dialog.Root>
          <Dialog.Trigger asChild><Button>dialog</Button></Dialog.Trigger>
          <Dialog.Content><Dialog.CloseTrigger asChild><Button>close</Button></Dialog.CloseTrigger></Dialog.Content>
        </Dialog.Root>
      </HoverCard.Content>
    </HoverCard.Root>
  ),
  checkbox: <Checkbox.Root><Checkbox.Control {...checkedAtFirst} onChange={() => log("checkbox")} /><Checkbox.Label>a</Checkbox.Label></Checkbox.Root>,
  switch: <Switch.Root><Switch.Control onChange={() => log("switch")} /><Switch.Label>a</Switch.Label></Switch.Root>,
  radio: choices(RadioGroup),
  segment: choices(SegmentGroup),
  rating: <RatingGroup.Root defaultValue={2}><RatingGroup.Control /></RatingGroup.Root>,
  stepper: (
    <NumberInput.Root defaultValue="1">
      <NumberInput.Input aria-label="n" />
      <NumberInput.Stepper>
        <NumberInput.IncrementTrigger aria-label="増やす" />
        <NumberInput.DecrementTrigger aria-label="減らす" />
      </NumberInput.Stepper>
    </NumberInput.Root>
  ),
  accordion: (
    <Accordion.Root disabled>
      <Accordion.Item value="a"><Accordion.ItemTrigger>a</Accordion.ItemTrigger><Accordion.ItemContent>中</Accordion.ItemContent></Accordion.Item>
    </Accordion.Root>
  ),
  toast: (
    <>
      <Button onClick={() => toaster.create({ title: "t", duration: 60000 })}>toast</Button>
      <Toaster {...{ label: "通知", closeLabel: "閉じる" }} />
    </>
  ),
};

const readOnly = new URLSearchParams(location.search).has("readonly");
export default function Page({ name }: { name: string }) {
  return readOnly ? (
    <Field.Root readOnly><Field.Label>L</Field.Label>{cases[name]}</Field.Root>
  ) : (
    cases[name]
  );
}

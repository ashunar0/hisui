// Menu。&open で最初から開く（見た目の比較用）
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Menu } from "@/components/ui/menu";
import { Popover } from "@/components/ui/popover";
import { log } from "../log";

const defaultOpen = new URLSearchParams(location.search).has("open");
const root = {
  defaultOpen,
  onOpenChange: (d: { open: boolean }) => log("menu:" + d.open),
  onSelect: (d: { value: string }) => log(d.value),
};

function Items() {
  return (
    <>
      <Menu.Item value="apple">Apple</Menu.Item>
      <Menu.Item value="banana">
        <Menu.ItemText>Banana</Menu.ItemText>
      </Menu.Item>
      <Menu.Item value="cherry" disabled>
        Cherry
      </Menu.Item>
      <Menu.Separator />
      <Menu.Item value="date">Date</Menu.Item>
    </>
  );
}

function Basic({ children = <Items /> }: { children?: ReactNode }) {
  return (
    <Menu.Root {...root}>
      <Menu.Trigger asChild>
        <Button>
          open<Menu.Indicator>▾</Menu.Indicator>
        </Button>
      </Menu.Trigger>
      <Menu.Content>{children}</Menu.Content>
    </Menu.Root>
  );
}

function Sub() {
  return (
    <Basic>
      <Menu.Item value="apple">Apple</Menu.Item>
      <Menu.Root onSelect={(d) => log("sub:" + d.value)}>
        <Menu.TriggerItem>More</Menu.TriggerItem>
        <Menu.Content>
          <Menu.Item value="one">One</Menu.Item>
          <Menu.Item value="two">Two</Menu.Item>
        </Menu.Content>
      </Menu.Root>
    </Basic>
  );
}

function Options() {
  const [checked, setChecked] = useState(true);
  const [value, setValue] = useState("x");
  return (
    <Menu.Root {...root} closeOnSelect={false}>
      <Menu.Trigger asChild>
        <Button>open</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Arrow>
          <Menu.ArrowTip />
        </Menu.Arrow>
        <Menu.ItemGroup>
          <Menu.ItemGroupLabel>Group</Menu.ItemGroupLabel>
          <Menu.CheckboxItem
            value="check"
            checked={checked}
            onCheckedChange={setChecked}
          >
            Check
          </Menu.CheckboxItem>
          <Menu.CheckboxItem value="off" checked={false} disabled>
            Off
          </Menu.CheckboxItem>
        </Menu.ItemGroup>
        <Menu.RadioItemGroup
          value={value}
          onValueChange={(d) => setValue(d.value)}
        >
          <Menu.RadioItem value="x">X</Menu.RadioItem>
          <Menu.RadioItem value="y">Y</Menu.RadioItem>
        </Menu.RadioItemGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

function Controlled() {
  const [open, setOpen] = useState(false);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>set true</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
      <Menu.Root
        open={open}
        onOpenChange={(d) => {
          log("req:" + d.open);
          if (!lock) setOpen(d.open);
        }}
      >
        <Menu.Trigger asChild>
          <Button>open</Button>
        </Menu.Trigger>
        <Menu.Content>
          <Items />
        </Menu.Content>
      </Menu.Root>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic />,
  sub: <Sub />,
  options: <Options />,
  controlled: <Controlled />,
  context: (
    <Menu.Root {...root}>
      <Menu.ContextTrigger>
        <div style={{ width: 300, height: 100 }}>area</div>
      </Menu.ContextTrigger>
      <Menu.Content>
        <Items />
      </Menu.Content>
    </Menu.Root>
  ),
  link: (
    <Basic>
      <Menu.Item value="link" asChild>
        <a href="#link">Link</a>
      </Menu.Item>
    </Basic>
  ),
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Basic />
      </Dialog.Content>
    </Dialog.Root>
  ),
  inPopover: (
    <Popover.Root defaultOpen>
      <Popover.Trigger asChild>
        <Button>popover</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Popover.Title>T</Popover.Title>
        <Basic />
      </Popover.Content>
    </Popover.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

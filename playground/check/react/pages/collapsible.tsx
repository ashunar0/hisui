// Collapsible
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible } from "@/components/ui/collapsible";
import { log } from "../log";
import { read } from "../runtime";

const parts = (
  <>
    <Collapsible.Trigger>
      詳細
      <Collapsible.Indicator />
    </Collapsible.Trigger>
    <Collapsible.Content>中身</Collapsible.Content>
    <Collapsible.Context>
      {({ open, setOpen }) => (
        <button type="button" onClick={() => setOpen(!read(open))}>
          {read(open) ? "中から閉じる" : "中から開く"}
        </button>
      )}
    </Collapsible.Context>
  </>
);

function Controlled() {
  const [open, setOpen] = useState(false);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Collapsible.Root
        open={open}
        onOpenChange={(details) => {
          log(`req:${details.open}`);
          if (!lock) setOpen(details.open);
        }}
      >
        {parts}
      </Collapsible.Root>
      <Button onClick={() => setOpen(!open)}>外から切り替え</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const onOpenChange = (details: { open: boolean }) => log(`${details.open}`);
const cases: Record<string, ReactNode> = {
  basic: <Collapsible.Root onOpenChange={onOpenChange}>{parts}</Collapsible.Root>,
  opened: (
    <Collapsible.Root defaultOpen onOpenChange={onOpenChange}>
      {parts}
    </Collapsible.Root>
  ),
  disabled: (
    <Collapsible.Root disabled onOpenChange={onOpenChange}>
      {parts}
    </Collapsible.Root>
  ),
  prevented: (
    <Collapsible.Root onOpenChange={onOpenChange}>
      <Collapsible.Trigger onClick={(event) => event.preventDefault()}>詳細</Collapsible.Trigger>
      <Collapsible.Content>中身</Collapsible.Content>
    </Collapsible.Root>
  ),
  controlled: <Controlled />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

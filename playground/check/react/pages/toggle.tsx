// Toggle
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { log } from "../log";

// 変更前は真偽の値、変更後は { pressed } が届く
const read = (details: unknown) =>
  typeof details === "object"
    ? (details as { pressed: boolean }).pressed
    : (details as boolean);

function Controlled() {
  const [pressed, setPressed] = useState(false);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Toggle.Root
        pressed={pressed}
        onPressedChange={(details: unknown) => {
          log(`req:${read(details)}`);
          if (!lock) setPressed(read(details));
        }}
      >
        T
      </Toggle.Root>
      <Button onClick={() => setPressed(true)}>on</Button>
      <Button onClick={() => setLock(!lock)}>lock</Button>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: (
    <div style={{ display: "flex", gap: 8 }}>
      <Toggle.Root onPressedChange={(details: unknown) => log(`${read(details)}`)}>T</Toggle.Root>
      <Toggle.Root defaultPressed>押した状態</Toggle.Root>
      <Toggle.Root disabled>無効</Toggle.Root>
      <Toggle.Root disabled defaultPressed>
        無効で押した状態
      </Toggle.Root>
      <Toggle.Root aria-label="通知" className="size-8 border-0 p-0">
        <Toggle.Indicator fallback="off">on</Toggle.Indicator>
      </Toggle.Root>
    </div>
  ),
  controlled: <Controlled />,
  prevented: (
    <Toggle.Root onClick={(event) => event.preventDefault()}>T</Toggle.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

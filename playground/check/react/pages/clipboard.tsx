// Clipboard
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Clipboard } from "@/components/ui/clipboard";
import { Dialog } from "@/components/ui/dialog";
import { log } from "../log";

// 変更前は defaultValue でも渡せた。value はどちらでも動く
const parts = (
  <Clipboard.Root
    value="コピーする文字"
    timeout={1200}
    onStatusChange={(details) => log(`${details.copied}`)}
  >
    <Clipboard.Label>共有</Clipboard.Label>
    <Clipboard.Control>
      <Clipboard.Input />
      <Clipboard.Trigger>
        <Clipboard.Indicator />
      </Clipboard.Trigger>
    </Clipboard.Control>
    <Clipboard.ValueText />
  </Clipboard.Root>
);

const cases: Record<string, ReactNode> = {
  basic: parts,
  dialog: (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button>開く</Button>
      </Dialog.Trigger>
      <Dialog.Content>
        <Dialog.Title>共有</Dialog.Title>
        {parts}
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

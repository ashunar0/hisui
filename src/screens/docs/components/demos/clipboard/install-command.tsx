"use client";

import { Clipboard } from "@/components/ui/clipboard";

export default function ClipboardInstallCommandDemo() {
  return (
    <Clipboard.Root value="pnpm add @ark-ui/react" className="w-80">
      <Clipboard.Label>Install command</Clipboard.Label>
      <Clipboard.Control>
        <Clipboard.Input />
        <Clipboard.Trigger>
          <Clipboard.Indicator />
        </Clipboard.Trigger>
      </Clipboard.Control>
    </Clipboard.Root>
  );
}

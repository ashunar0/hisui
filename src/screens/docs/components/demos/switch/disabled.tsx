"use client";

import { Switch } from "@/components/ui/switch";

export default function SwitchDisabledDemo() {
  return (
    <div className="flex flex-col gap-2">
      <Switch.Root>
        <Switch.Control disabled />
        <Switch.Label>Disabled</Switch.Label>
      </Switch.Root>
      <Switch.Root>
        <Switch.Control disabled defaultChecked />
        <Switch.Label>Disabled checked</Switch.Label>
      </Switch.Root>
    </div>
  );
}

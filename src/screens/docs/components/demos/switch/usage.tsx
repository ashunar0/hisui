"use client";

import { Switch } from "@/components/ui/switch";

export default function SwitchUsageDemo() {
  return (
    <Switch.Root>
      <Switch.Control defaultChecked />
      <Switch.Label>Wi-Fi</Switch.Label>
    </Switch.Root>
  );
}

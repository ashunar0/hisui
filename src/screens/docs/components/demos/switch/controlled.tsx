"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";

export default function SwitchControlledDemo() {
  const [checked, setChecked] = useState(true);
  return (
    <Switch.Root>
      <Switch.Control
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
      />
      <Switch.Label>checked = {String(checked)}</Switch.Label>
    </Switch.Root>
  );
}

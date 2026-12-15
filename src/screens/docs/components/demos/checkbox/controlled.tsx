"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export default function CheckboxControlledDemo() {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox.Root>
      <Checkbox.Control
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
      />
      <Checkbox.Label>checked = {String(checked)}</Checkbox.Label>
    </Checkbox.Root>
  );
}

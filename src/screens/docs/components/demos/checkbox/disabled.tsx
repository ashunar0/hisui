"use client";

import { Checkbox } from "@/components/ui/checkbox";

export default function CheckboxDisabledDemo() {
  return (
    <div className="flex flex-col gap-2">
      <Checkbox.Root>
        <Checkbox.Control disabled />
        <Checkbox.Label>Disabled</Checkbox.Label>
      </Checkbox.Root>
      <Checkbox.Root>
        <Checkbox.Control disabled defaultChecked />
        <Checkbox.Label>Disabled checked</Checkbox.Label>
      </Checkbox.Root>
    </div>
  );
}

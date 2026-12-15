"use client";

import { Checkbox } from "@/components/ui/checkbox";

export default function CheckboxUsageDemo() {
  return (
    <Checkbox.Root>
      <Checkbox.Control defaultChecked />
      <Checkbox.Label>Accept terms</Checkbox.Label>
    </Checkbox.Root>
  );
}

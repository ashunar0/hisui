"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

export default function CheckboxIndeterminateDemo() {
  const [state, setState] = useState<"off" | "checked" | "indeterminate">(
    "indeterminate",
  );
  const next =
    state === "off" ? "checked" : state === "checked" ? "indeterminate" : "off";
  return (
    <Checkbox.Root>
      <Checkbox.Control
        checked={state === "checked"}
        indeterminate={state === "indeterminate"}
        onChange={() => setState(next)}
      />
      <Checkbox.Label>state: {state} (click to cycle)</Checkbox.Label>
    </Checkbox.Root>
  );
}

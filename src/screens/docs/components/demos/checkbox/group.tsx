"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

const FRUITS = ["apple", "banana", "cherry"] as const;

export default function CheckboxGroupDemo() {
  const [value, setValue] = useState<string[]>(["apple"]);
  return (
    <Checkbox.Group aria-label="Fruits">
      {FRUITS.map((f) => (
        <Checkbox.Root key={f}>
          <Checkbox.Control
            name="fruits"
            value={f}
            checked={value.includes(f)}
            onChange={(e) =>
              setValue((prev) =>
                e.target.checked ? [...prev, f] : prev.filter((v) => v !== f),
              )
            }
          />
          <Checkbox.Label>{f}</Checkbox.Label>
        </Checkbox.Root>
      ))}
      <p className="text-fg-muted text-xs">selected: [{value.join(", ")}]</p>
    </Checkbox.Group>
  );
}

"use client";

import { useState } from "react";
import { Select, createListCollection } from "@/components/ui/select";

const FRAMEWORKS = createListCollection({
  items: [
    { label: "React", value: "react" },
    { label: "Vue", value: "vue" },
    { label: "Svelte", value: "svelte" },
    { label: "Solid", value: "solid" },
  ],
});

export default function SelectClearableDemo() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Select.Root
      collection={FRAMEWORKS}
      value={value}
      onValueChange={(d) => setValue(d.value)}
    >
      <Select.Control className="w-48">
        <Select.Trigger className="w-full pe-9">
          <Select.ValueText placeholder="Pick one" />
        </Select.Trigger>
        {value.length > 0 ? (
          <Select.ClearTrigger className="absolute end-2.5" />
        ) : (
          <Select.Indicator className="pointer-events-none absolute end-3" />
        )}
      </Select.Control>
      <Select.Content>
        <Select.List>
          {FRAMEWORKS.items.map((f) => (
            <Select.Item key={f.value} item={f}>
              <Select.ItemText>{f.label}</Select.ItemText>
              <Select.ItemIndicator />
            </Select.Item>
          ))}
        </Select.List>
      </Select.Content>
    </Select.Root>
  );
}

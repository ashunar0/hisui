"use client";

import { Stack } from "@/components/ui/stack";
import { Box } from "./box";

// direction は row だけ。指定しなければ縦に積む
const DIRECTIONS = [
  { label: "row", direction: "row" },
  { label: "指定なし（縦）", direction: undefined },
] as const;

export default function StackDirectionDemo() {
  return (
    <div className="flex flex-col gap-4">
      {DIRECTIONS.map(({ label, direction }) => (
        <div key={label} className="flex flex-col gap-1">
          <span className="font-mono text-fg-muted text-[11px]">{label}</span>
          <Stack direction={direction} gap="sm">
            <Box>1</Box>
            <Box>2</Box>
            <Box>3</Box>
          </Stack>
        </div>
      ))}
    </div>
  );
}

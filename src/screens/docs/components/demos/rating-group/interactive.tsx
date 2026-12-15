"use client";

import { useState } from "react";
import { RatingGroup } from "@/components/ui/rating-group";

export default function RatingGroupInteractiveDemo() {
  const [value, setValue] = useState(3);
  return (
    <RatingGroup.Root
      value={value}
      onChange={(e) => setValue(Number(e.target.value))}
      className="w-fit"
    >
      <RatingGroup.Label>Rate this primitive</RatingGroup.Label>
      <div className="flex items-center gap-3">
        <RatingGroup.Control />
        <span className="text-fg-muted text-sm tabular-nums">
          {value.toFixed(1)} / 5
        </span>
      </div>
    </RatingGroup.Root>
  );
}

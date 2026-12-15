"use client";

import { useState } from "react";
import { RatingGroup } from "@/components/ui/rating-group";

export default function RatingGroupAllowHalfDemo() {
  const [value, setValue] = useState(3.5);
  return (
    <RatingGroup.Root
      value={value}
      onChange={(e) => setValue(Number(e.target.value))}
      allowHalf
      className="w-fit"
    >
      <RatingGroup.Label>Overall</RatingGroup.Label>
      <div className="flex items-center gap-3">
        <RatingGroup.Control className="gap-1.5">
          {[1, 2, 3, 4, 5].map((index) => (
            <RatingGroup.Item key={index} index={index} className="size-8" />
          ))}
        </RatingGroup.Control>
        <span className="font-semibold text-2xl text-fg tabular-nums">
          {value.toFixed(1)}
        </span>
      </div>
    </RatingGroup.Root>
  );
}

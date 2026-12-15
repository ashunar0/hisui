"use client";

import { RatingGroup } from "@/components/ui/rating-group";

export default function RatingGroupReadonlyDisabledDemo() {
  return (
    <div className="flex flex-wrap gap-8">
      <RatingGroup.Root value={4.5} allowHalf readOnly>
        <RatingGroup.Label>Read only (4.5)</RatingGroup.Label>
        <RatingGroup.Control />
      </RatingGroup.Root>

      <RatingGroup.Root defaultValue={2} disabled>
        <RatingGroup.Label>Disabled</RatingGroup.Label>
        <RatingGroup.Control />
      </RatingGroup.Root>
    </div>
  );
}

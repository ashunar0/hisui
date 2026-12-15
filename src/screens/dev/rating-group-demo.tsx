import { useState } from "react";
import { RatingGroup } from "@/components/ui/rating-group";

export function RatingGroupDemo() {
  const [rating, setRating] = useState(3);
  const [overall, setOverall] = useState(3.5);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-xs text-fg-muted">
          interactive + value / onChange (値を tabular text 表示)
        </span>
        <RatingGroup.Root
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="w-fit"
        >
          <RatingGroup.Label>Rate this primitive</RatingGroup.Label>
          <div className="flex items-center gap-3">
            <RatingGroup.Control />
            <span className="text-sm tabular-nums text-fg-muted">
              {rating.toFixed(1)} / 5
            </span>
          </div>
        </RatingGroup.Root>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs text-fg-muted">
          allowHalf + larger (Item を size-8 に上書き)
        </span>
        <RatingGroup.Root
          value={overall}
          onChange={(e) => setOverall(Number(e.target.value))}
          allowHalf
          className="w-fit"
        >
          <RatingGroup.Label>Overall</RatingGroup.Label>
          <div className="flex items-center gap-3">
            <RatingGroup.Control className="gap-1.5">
              {[1, 2, 3, 4, 5].map((index) => (
                <RatingGroup.Item
                  key={index}
                  index={index}
                  className="size-8"
                />
              ))}
            </RatingGroup.Control>
            <span className="text-2xl font-semibold tabular-nums text-fg">
              {overall.toFixed(1)}
            </span>
          </div>
        </RatingGroup.Root>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs text-fg-muted">
          readOnly + disabled (state demo を 2 つ並べる)
        </span>
        <div className="flex flex-wrap gap-8">
          <RatingGroup.Root value={4.5} allowHalf readOnly>
            <RatingGroup.Label>Read only (4.5 固定)</RatingGroup.Label>
            <RatingGroup.Control />
          </RatingGroup.Root>

          <RatingGroup.Root defaultValue={2} disabled>
            <RatingGroup.Label>Disabled</RatingGroup.Label>
            <RatingGroup.Control />
          </RatingGroup.Root>
        </div>
      </div>
    </div>
  );
}

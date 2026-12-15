"use client";

import { Progress } from "@/components/ui/progress";

export default function ProgressIndeterminateDemo() {
  return (
    <div className="flex max-w-md flex-col gap-6">
      <Progress.Root value={null}>
        <Progress.Label>Loading…</Progress.Label>
        <Progress.Track>
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
      <Progress.Root value={null}>
        <Progress.Circle aria-label="読み込み中">
          <Progress.CircleTrack />
          <Progress.CircleRange />
        </Progress.Circle>
      </Progress.Root>
    </div>
  );
}

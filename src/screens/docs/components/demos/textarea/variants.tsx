"use client";

import { Textarea } from "@/components/ui/textarea";

export default function TextareaVariantsDemo() {
  return (
    <div className="flex max-w-md flex-col gap-3">
      <Textarea placeholder="outline" />
      <Textarea emphasis="subtle" placeholder="subtle" />
      <Textarea flushed placeholder="flushed" />
    </div>
  );
}

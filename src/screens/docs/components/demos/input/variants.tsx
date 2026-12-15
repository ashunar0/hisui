"use client";

import { Input } from "@/components/ui/input";

export default function InputVariantsDemo() {
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <Input placeholder="outline" />
      <Input emphasis="subtle" placeholder="subtle" />
      <Input flushed placeholder="flushed" />
    </div>
  );
}

"use client";

import { Input } from "@/components/ui/input";

export default function InputInvalidDemo() {
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <Input invalid placeholder="outline invalid" />
      <Input emphasis="subtle" invalid placeholder="subtle invalid" />
      <Input flushed invalid placeholder="flushed invalid" />
    </div>
  );
}

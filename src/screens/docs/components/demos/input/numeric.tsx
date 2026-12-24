"use client";

import { Input } from "@/components/ui/input";

export default function InputNumericDemo() {
  return (
    <div className="flex w-40 flex-col gap-3">
      <Input numeric aria-label="金額" placeholder="0" />
      <Input numeric inputMode="decimal" aria-label="数量" placeholder="0.0" />
    </div>
  );
}

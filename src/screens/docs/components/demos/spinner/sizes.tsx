"use client";

import { Spinner } from "@/components/ui/spinner";

export default function SpinnerSizesDemo() {
  return (
    <div className="flex items-end gap-6">
      <Spinner size="xs" />
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
      <Spinner size="xl" />
    </div>
  );
}

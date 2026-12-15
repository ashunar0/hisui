"use client";

import { Wifi } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";

export default function ToggleUsageDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle.Root>
        <Wifi className="size-4" strokeWidth={2} />
        Wifi
      </Toggle.Root>
      <Toggle.Root defaultPressed>
        <Wifi className="size-4" strokeWidth={2} />
        Wifi
      </Toggle.Root>
      <Toggle.Root disabled>
        <Wifi className="size-4" strokeWidth={2} />
        Wifi
      </Toggle.Root>
    </div>
  );
}

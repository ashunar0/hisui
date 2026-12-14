"use client";

import { Bell } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

const VARIANTS = [
  "solid",
  "subtle",
  "outline",
  "ghost",
  "surface",
  "plain",
] as const;

export default function IconButtonVariantsDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((v) => (
        <IconButton key={v} emphasis={v} aria-label={`Bell ${v}`}>
          <Icon><Bell /></Icon>
        </IconButton>
      ))}
    </div>
  );
}

"use client";

import { Bold, Italic, Underline } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

export default function IconButtonToolbarDemo() {
  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-border p-1">
      <IconButton aria-label="Bold">
        <Icon><Bold /></Icon>
      </IconButton>
      <IconButton aria-label="Italic">
        <Icon><Italic /></Icon>
      </IconButton>
      <IconButton aria-label="Underline">
        <Icon><Underline /></Icon>
      </IconButton>
    </div>
  );
}

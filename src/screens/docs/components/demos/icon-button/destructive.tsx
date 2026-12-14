"use client";

import { Trash2 } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

export default function IconButtonDestructiveDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton tone="danger" aria-label="Delete">
        <Icon><Trash2 /></Icon>
      </IconButton>
      <IconButton
        emphasis="subtle"
        tone="danger"
        aria-label="Delete subtle"
      >
        <Icon><Trash2 /></Icon>
      </IconButton>
    </div>
  );
}

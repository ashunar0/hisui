"use client";

import { Heart } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

const PALETTES = ["neutral", "success", "danger", "warning", "info"] as const;

export default function IconButtonColorPalettesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {PALETTES.map((p) => (
        <IconButton
          key={p}
          emphasis="subtle"
          tone={p}
          aria-label={`Heart ${p}`}
        >
          <Icon><Heart /></Icon>
        </IconButton>
      ))}
    </div>
  );
}

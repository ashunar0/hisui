"use client";

import { Search } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

const SIZES = ["xs", "sm", "md", "lg"] as const;

export default function IconButtonSizesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map((s) => (
        <IconButton key={s} size={s} aria-label={`Search ${s}`}>
          <Icon>
            <Search />
          </Icon>
        </IconButton>
      ))}
    </div>
  );
}

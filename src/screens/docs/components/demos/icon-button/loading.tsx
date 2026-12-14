"use client";

import { Plus } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

export default function IconButtonLoadingDemo() {
  return (
    <IconButton loading aria-label="Saving">
      <Icon><Plus /></Icon>
    </IconButton>
  );
}

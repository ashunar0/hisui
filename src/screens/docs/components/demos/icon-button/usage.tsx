"use client";

import { Plus } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/components/ui/icon";

export default function IconButtonUsageDemo() {
  return (
    <IconButton aria-label="Add">
      <Icon><Plus /></Icon>
    </IconButton>
  );
}

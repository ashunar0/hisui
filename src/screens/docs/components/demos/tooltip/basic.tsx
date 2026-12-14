"use client";

import { Bell } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { Tooltip } from "@/components/ui/tooltip";
import { Icon } from "@/components/ui/icon";

export default function TooltipBasicDemo() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <IconButton aria-label="Notifications">
          <Icon><Bell /></Icon>
        </IconButton>
      </Tooltip.Trigger>
      <Tooltip.Content>Notifications</Tooltip.Content>
    </Tooltip.Root>
  );
}

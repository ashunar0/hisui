"use client";

import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export default function ButtonWithIconDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button>
        <Icon><Plus /></Icon>
        New item
      </Button>
      <Button emphasis="outline">
        Continue
        <Icon><ArrowRight /></Icon>
      </Button>
      <Button emphasis="subtle" tone="danger">
        <Icon><Trash2 /></Icon>
        Delete
      </Button>
    </div>
  );
}

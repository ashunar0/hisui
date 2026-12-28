"use client";

import { Button } from "@/components/ui/button";
import { Group } from "@/components/ui/group";
import { Input } from "@/components/ui/input";

const SIZES = ["xs", "sm", "md", "lg"] as const;

export default function GroupSizesDemo() {
  return (
    <div className="flex w-80 flex-col gap-4">
      {SIZES.map((size) => (
        <Group key={size} size={size} attached>
          <Input aria-label={`検索（${size}）`} placeholder={size} />
          <Button emphasis="outline">検索</Button>
        </Group>
      ))}
    </div>
  );
}

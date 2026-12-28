"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Group } from "@/components/ui/group";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";

export default function GroupAttachedDemo() {
  return (
    <div className="flex w-80 flex-col gap-4">
      <Group attached>
        <Input type="search" aria-label="申請を検索" />
        <Button emphasis="outline">検索</Button>
      </Group>
      <Group attached>
        <Input type="search" aria-label="部署を検索" />
        <IconButton emphasis="outline" aria-label="検索">
          <Search />
        </IconButton>
      </Group>
      <Group attached>
        <Button emphasis="outline">日</Button>
        <Button emphasis="outline">週</Button>
        <Button emphasis="outline">月</Button>
      </Group>
    </div>
  );
}

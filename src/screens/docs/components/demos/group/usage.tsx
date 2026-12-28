"use client";

import { Affix } from "@/components/ui/affix";
import { Button } from "@/components/ui/button";
import { Group } from "@/components/ui/group";
import { Input } from "@/components/ui/input";

export default function GroupUsageDemo() {
  return (
    <div className="flex w-80 flex-col gap-4">
      <Group>
        <Input aria-label="メールアドレス" type="email" />
        <Button>招待</Button>
      </Group>
      <Group>
        <Input numeric aria-label="金額（円）" />
        <Affix>円</Affix>
      </Group>
    </div>
  );
}

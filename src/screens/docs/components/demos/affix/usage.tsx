"use client";

import { Affix } from "@/components/ui/affix";
import { Field } from "@/components/ui/field";
import { Group } from "@/components/ui/group";
import { Input } from "@/components/ui/input";

export default function AffixUsageDemo() {
  return (
    <div className="flex w-60 flex-col gap-4">
      <Field.Root>
        <Field.Label>金額（円）</Field.Label>
        <Group>
          <Field.Input numeric />
          <Affix>円</Affix>
        </Group>
      </Field.Root>
      <Group>
        <Input numeric aria-label="年" />
        <Affix>年</Affix>
        <Input numeric aria-label="月" />
        <Affix>月</Affix>
      </Group>
    </div>
  );
}

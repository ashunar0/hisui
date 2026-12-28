"use client";

import { useState } from "react";
import { Tag } from "@/components/ui/tag";

const CONDITIONS = [
  { type: "状態", value: "承認待ち" },
  { type: "部署", value: "営業部" },
  { type: "取引先", value: "株式会社サンプル" },
];

export default function TagUsageDemo() {
  const [conditions, setConditions] = useState(CONDITIONS);
  return (
    <div className="flex flex-wrap gap-2">
      <Tag.Root>
        <Tag.Type>年度</Tag.Type>
        2026年度
      </Tag.Root>
      {conditions.map((condition) => (
        <Tag.Root key={condition.type}>
          <Tag.Type>{condition.type}</Tag.Type>
          {condition.value}
          <Tag.Remove
            aria-label={`${condition.type}「${condition.value}」を外す`}
            onClick={() =>
              setConditions(conditions.filter((c) => c !== condition))
            }
          />
        </Tag.Root>
      ))}
    </div>
  );
}

"use client";

import type { CSSProperties } from "react";
import { DescriptionList } from "@/components/ui/description-list";

const width = { "--hs-description-list-term-width": "5rem" } as CSSProperties;

export default function DescriptionListTermWidthDemo() {
  return (
    <DescriptionList.Root style={width}>
      <DescriptionList.Item>
        <DescriptionList.Term>金額</DescriptionList.Term>
        <DescriptionList.Details>1,280円</DescriptionList.Details>
      </DescriptionList.Item>
      <DescriptionList.Item>
        <DescriptionList.Term>科目</DescriptionList.Term>
        <DescriptionList.Details>旅費交通費</DescriptionList.Details>
      </DescriptionList.Item>
    </DescriptionList.Root>
  );
}

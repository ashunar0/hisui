"use client";

import { Avatar } from "@/components/ui/avatar";
import { DescriptionList } from "@/components/ui/description-list";

export default function DescriptionListUsageDemo() {
  return (
    <DescriptionList.Root className="w-96">
      <DescriptionList.Item align="center">
        <DescriptionList.Term>申請者</DescriptionList.Term>
        <DescriptionList.Details className="flex items-center gap-2">
          <Avatar.Root size="xs">
            <Avatar.Fallback>佐</Avatar.Fallback>
          </Avatar.Root>
          佐藤 花子
        </DescriptionList.Details>
      </DescriptionList.Item>
      <DescriptionList.Item>
        <DescriptionList.Term>部署</DescriptionList.Term>
        <DescriptionList.Details>営業部</DescriptionList.Details>
      </DescriptionList.Item>
      <DescriptionList.Item>
        <DescriptionList.Term>備考</DescriptionList.Term>
        <DescriptionList.Details>
          取引先との打ち合わせのため、品川駅から横浜駅まで往復しました。領収書は添付のとおりです。
        </DescriptionList.Details>
      </DescriptionList.Item>
    </DescriptionList.Root>
  );
}

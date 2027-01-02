import { Command } from "@hisui-ui/react";

const clients = [
  { label: "サンプル商事", value: "c-001", kana: "さんぷるしょうじ" },
  { label: "見本製作所", value: "c-002", kana: "みほんせいさくしょ" },
  { label: "例示物流", value: "c-003", kana: "れいじぶつりゅう" },
  { label: "架空システムズ", value: "c-004", kana: "かくうしすてむず" },
];

export default function Basic() {
  return (
    <Command
      items={clients}
      keywords={(item) => item.kana}
      placeholder="取引先を検索"
      emptyText="該当する取引先がありません"
    />
  );
}

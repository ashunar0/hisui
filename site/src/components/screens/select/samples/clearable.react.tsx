import { Select } from "@hisui-ui/react";

export default function Clearable() {
  return (
    <Select
      aria-label="ステータスで絞り込み"
      items={["下書き", "承認待ち", "送付済み", "入金済み"]}
      defaultValue="承認待ち"
      placeholder="すべてのステータス"
      clearable
    />
  );
}

import { Badge, DescriptionList } from "@hisui-ui/react";

export default function Basic() {
  return (
    <DescriptionList>
      <DescriptionList.Item term="請求書番号">INV-0128</DescriptionList.Item>
      <DescriptionList.Item term="取引先">サンプル商事</DescriptionList.Item>
      <DescriptionList.Item term="ステータス">
        <Badge tone="warning">承認待ち</Badge>
      </DescriptionList.Item>
      <DescriptionList.Item term="備考">
        12 月分の保守費用です。見積書番号 EST-0091 の内容で請求します。
      </DescriptionList.Item>
    </DescriptionList>
  );
}

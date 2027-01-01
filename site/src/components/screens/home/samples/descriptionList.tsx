import { Badge, DescriptionList } from "../../../../lib/library/ui";

export const DescriptionListSample = () => (
  <DescriptionList>
    <DescriptionList.Item term="申請番号">EX-1042</DescriptionList.Item>
    <DescriptionList.Item term="状態" align="center">
      <Badge tone="warning">承認待ち</Badge>
    </DescriptionList.Item>
    <DescriptionList.Item term="備考">
      大阪の取引先を訪問した際の交通費です。往復の新幹線の運賃を含みます。
    </DescriptionList.Item>
  </DescriptionList>
);

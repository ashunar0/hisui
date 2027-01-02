import { Badge } from "@hisui-ui/react";

export default function Tone() {
  return (
    <>
      <Badge tone="neutral">下書き</Badge>
      <Badge tone="primary">対応中</Badge>
      <Badge tone="success">入金済み</Badge>
      <Badge tone="danger">期限超過</Badge>
      <Badge tone="warning">承認待ち</Badge>
      <Badge tone="info">送付済み</Badge>
    </>
  );
}

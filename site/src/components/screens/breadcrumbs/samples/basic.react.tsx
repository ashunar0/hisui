import { Breadcrumbs } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Breadcrumbs aria-label="請求書の階層">
      <Breadcrumbs.Item href="#home">ホーム</Breadcrumbs.Item>
      <Breadcrumbs.Item href="#invoices">請求書</Breadcrumbs.Item>
      <Breadcrumbs.Item current>INV-0128</Breadcrumbs.Item>
    </Breadcrumbs>
  );
}

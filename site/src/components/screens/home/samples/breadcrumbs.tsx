import { Breadcrumbs } from "../../../../lib/library/ui";

export const BreadcrumbsSample = () => (
  <Breadcrumbs>
    <Breadcrumbs.Item href="#breadcrumbs">ホーム</Breadcrumbs.Item>
    <Breadcrumbs.Item href="#breadcrumbs">経費申請</Breadcrumbs.Item>
    <Breadcrumbs.Item current>EX-1042</Breadcrumbs.Item>
  </Breadcrumbs>
);

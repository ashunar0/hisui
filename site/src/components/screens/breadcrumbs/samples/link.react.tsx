import { Breadcrumbs } from "@hisui-ui/react";

export default function RouterLink() {
  return (
    <Breadcrumbs aria-label="取引先の階層">
      <Breadcrumbs.Item>
        <Breadcrumbs.Link asChild>
          <a href="#clients">取引先</a>
        </Breadcrumbs.Link>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item current>サンプル商事</Breadcrumbs.Item>
    </Breadcrumbs>
  );
}

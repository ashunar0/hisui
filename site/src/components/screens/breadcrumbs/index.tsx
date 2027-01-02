import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Breadcrumbs } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const itemRows: PropRow<typeof Breadcrumbs.Item>[] = [
  {
    name: "href",
    type: "string",
    description: "リンク先。中に Breadcrumbs.Link を置く場合は指定しない",
  },
  {
    name: "current",
    type: "boolean",
    default: "false",
    description: "現在のページ。リンクにしない",
  },
];
const linkRows: PropRow<typeof Breadcrumbs.Link>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "a を作らず、子の要素をリンクの見た目にする",
  },
];

export default function BreadcrumbsScreen() {
  return (
    <ComponentPage
      name="Breadcrumbs"
      description="現在のページまでの階層を表示します。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("link", {
          title: "ルーターのリンク",
          note: "ルーターの `Link` などを使う場合は、`Breadcrumbs.Link` に `asChild` で渡します。",
        }),
      ]}
      tables={[
        { title: "Breadcrumbs.Item", rows: itemRows },
        { title: "Breadcrumbs.Link", rows: linkRows },
      ]}
    />
  );
}

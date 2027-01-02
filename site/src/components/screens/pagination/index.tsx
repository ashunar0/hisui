import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Pagination } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Pagination.Root>[] = [
  { name: "count", type: "number", signal: true, description: "全体の件数（必須）" },
  { name: "pageSize", type: "number", default: "10", signal: true, description: "1 ページの件数" },
  {
    name: "page",
    type: "number",
    signal: true,
    description: "現在のページ。onPageChange と一緒に指定する",
  },
  { name: "defaultPage", type: "number", default: "1", description: "最初のページ" },
  {
    name: "onPageChange",
    type: "(details: { page: number; pageSize: number }) => void",
    description: "ページを移動したときに呼ぶ",
  },
  {
    name: "getPageUrl",
    type: "(details: { page: number; pageSize: number }) => string",
    description: "ページの URL を返す。現在のページは URL から取得し、page に指定する",
  },
  {
    name: "siblingCount",
    type: "number",
    default: "1",
    description: "現在のページの左右に表示する番号の数",
  },
  { name: "boundaryCount", type: "number", default: "1", description: "両端に表示する番号の数" },
];

export default function PaginationScreen() {
  return (
    <ComponentPage
      name="Pagination"
      description="件数の多い一覧を、ページに分けて表示します。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("range", {
          title: "表示中の範囲",
          note: "`Pagination.Context` で、現在のページに表示する範囲を取得できます。",
          layout: "stack",
        }),
        sample("link", {
          title: "リンク",
          note: "`getPageUrl` を指定すると、番号と矢印がリンクになります。",
        }),
      ]}
      cautions={[
        "ページは 1 から数えます。",
        "同じ画面に 2 つ以上置く場合は、`aria-label` で区別します。",
      ]}
      tables={[{ title: "Pagination.Root", rows: rootRows }]}
    />
  );
}

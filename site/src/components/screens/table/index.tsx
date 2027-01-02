import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Table } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Table.Root>[] = [
  {
    name: "variant",
    type: '"plain" | "outline"',
    default: '"plain"',
    description: "見た目の種類。outline は枠で囲む",
  },
  {
    name: "size",
    type: '"sm" | "md"',
    default: '"md"',
    description: "大きさ。sm は行の高さを詰める",
  },
  {
    name: "maxHeight",
    type: "string",
    description: "高さの上限。超えた分は表の中でスクロールし、見出しの行を固定する",
  },
  {
    name: "pinnedColumns",
    type: "1 | 2 | 3",
    description: "横にスクロールしても動かさない列の数。左端から数える",
  },
];
const rowRows: PropRow<typeof Table.Row>[] = [
  {
    name: "selected",
    type: "boolean",
    default: "false",
    signal: true,
    description: "選択中の行の見た目にする",
  },
];
const headRows: PropRow<typeof Table.Head>[] = [
  {
    name: "numeric",
    type: "boolean",
    default: "false",
    description: "金額や件数。右に寄せ、数字の幅をそろえる",
  },
  {
    name: "align",
    type: '"start" | "center" | "end"',
    default: '"start"',
    description: "横の位置。数字には numeric を使う",
  },
  {
    name: "fit",
    type: "boolean",
    default: "false",
    description: "列を中身の幅まで縮め、折り返さない",
  },
];
const sortableHeadRows: PropRow<typeof Table.SortableHead>[] = [
  {
    name: "direction",
    type: '"asc" | "desc"',
    signal: true,
    description: "この列で並べ替えている場合の向き。ほかの列で並べ替えている場合は指定しない",
  },
  { name: "onSort", type: "() => void", description: "見出しを押したときに呼ぶ" },
];
const emptyRows: PropRow<typeof Table.Empty>[] = [
  {
    name: "colspan",
    type: "number",
    reactName: "colSpan",
    signal: true,
    description: "列の数（必須）",
  },
];

export default function TableScreen() {
  return (
    <ComponentPage
      name="Table"
      description="データを行と列で表示します。1 件の詳細を項目ごとに表示する場合は `DescriptionList` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "full" }),
        sample("sort", { title: "並べ替え", layout: "full" }),
        sample("select", { title: "行の選択", layout: "full" }),
        sample("scroll", {
          title: "列と見出しの固定",
          note: "列が多い場合は `pinnedColumns`、行が多い場合は `maxHeight` を指定します。",
          layout: "full",
        }),
        sample("empty", { title: "データがない場合", layout: "full" }),
      ]}
      cautions={[
        "表の名前を `aria-label` で付けます。",
        "`selected` は見た目だけを変えます。選択中であることは、行の中の `Checkbox` で伝えます。",
        "固定した列の幅が、見えている範囲の半分を超える場合は固定されません。",
      ]}
      tables={[
        { title: "Table.Root", rows: rootRows },
        { title: "Table.Row", rows: rowRows },
        {
          title: "Table.Head・Table.Cell・Table.RowHeader",
          note: "行の見出しになるセル（請求書番号など）には `Table.RowHeader` を使います。",
          rows: headRows,
        },
        {
          title: "Table.SortableHead",
          note: "上の表の props も指定できます。",
          rows: sortableHeadRows,
        },
        { title: "Table.Empty", rows: emptyRows },
      ]}
    />
  );
}

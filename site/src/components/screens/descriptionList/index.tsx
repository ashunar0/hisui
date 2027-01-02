import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { DescriptionList } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const itemRows: PropRow<typeof DescriptionList.Item>[] = [
  {
    name: "term",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "項目名（必須）。値は中に書く",
  },
  {
    name: "align",
    type: '"baseline" | "center"',
    default: '"baseline"',
    description: "項目名の縦の位置。baseline は、値の 1 行目の文字とそろえる",
  },
];

export default function DescriptionListScreen() {
  return (
    <ComponentPage
      name="DescriptionList"
      description="1 件のデータを、項目名と値の組で表示します。複数のデータを並べて比べる場合は `Table` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("align", {
          title: "項目名の位置",
          note: '値がアイコンや `Avatar` で始まる場合は、`align="center"` を指定します。',
          layout: "stack",
        }),
      ]}
      tables={[{ title: "DescriptionList.Item", rows: itemRows }]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Skeleton } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const skeletonRows: PropRow<typeof Skeleton>[] = [
  {
    name: "text",
    type: "boolean",
    default: "false",
    description: "文字の代わりに置く。高さが、周りの文字の 1 行分になる",
  },
];

export default function SkeletonScreen() {
  return (
    <ComponentPage
      name="Skeleton"
      description="読み込み中に、内容の代わりに表示する灰色の面です。内容と同じ大きさにすると、読み込みが終わったときに表示の位置がずれません。"
      examples={[
        sample("card", { title: "基本", layout: "stack" }),
        sample("table", { title: "表", layout: "full" }),
      ]}
      cautions={[
        '`Skeleton` は読み上げません。囲む要素に `aria-busy="true"` を付け、`VisuallyHidden` などで読み込み中であることを伝えます。',
      ]}
      tables={[
        {
          title: "Skeleton",
          note: "大きさと形は、`style` か `class`（React 版では `className`）で指定します。",
          rows: skeletonRows,
        },
      ]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Progress } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const progressRows: PropRow<typeof Progress>[] = [
  {
    name: "value",
    type: "number | null",
    signal: true,
    description: "現在の値（必須）。割合がわからない場合は null",
  },
  { name: "min", type: "number", default: "0", signal: true, description: "最小の値" },
  { name: "max", type: "number", default: "100", signal: true, description: "最大の値" },
  {
    name: "label",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "棒の上に表示する名前",
  },
  { name: "showValue", type: "boolean", default: "false", description: "数字を表示する" },
  {
    name: "formatOptions",
    type: "Intl.NumberFormatOptions",
    description: "数字の形式。省略すると % で表示する",
  },
];

export default function ProgressScreen() {
  return (
    <ComponentPage
      name="Progress"
      description="処理の進み具合を棒で表示します。終わりまでの割合がわからず、表示する場所が狭い場合は `Spinner` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("indeterminate", {
          title: "割合がわからない処理",
          note: "`value` に `null` を指定します。",
          layout: "stack",
        }),
        sample("custom", { title: "数字の表示の変更", layout: "stack" }),
      ]}
      cautions={[
        "名前を `label` か `aria-label` で付けます。",
        "`Progress.ValueText` に文字を書く場合は、`Progress.Track` の `aria-valuetext` にも同じ文字を指定します。",
      ]}
      tables={[{ title: "Progress", rows: progressRows }]}
    />
  );
}

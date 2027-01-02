import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { ToggleGroup } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof ToggleGroup.Root>[] = [
  {
    name: "value",
    type: "string[]",
    signal: true,
    description: "オンの項目の value。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string[]", default: "[]", description: "最初にオンにする項目" },
  {
    name: "onValueChange",
    type: "(details: { value: string[] }) => void",
    description: "切り替えたときに呼ぶ",
  },
  {
    name: "multiple",
    type: "boolean",
    default: "false",
    description: "複数の項目を同時にオンにできるようにする",
  },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "すべての項目を無効にする",
  },
];
const itemRows: PropRow<typeof ToggleGroup.Item>[] = [
  { name: "value", type: "string", description: "項目の値（必須）" },
  { name: "label", type: "string", description: "アイコンだけを置く場合の名前" },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "この項目だけを無効にする",
  },
];

export default function ToggleGroupScreen() {
  return (
    <ComponentPage
      name="ToggleGroup"
      description="オンとオフを切り替えるボタンを並べます。選択中の項目をもう一度押すと、オフになります。必ず 1 つを選択する場合は `SegmentGroup` を使います。"
      examples={[
        sample("multiple", { title: "複数の選択" }),
        sample("single", { title: "1 つの選択" }),
        sample("icon", { title: "アイコンだけの項目" }),
      ]}
      cautions={[
        "`value` は、1 つだけ選択する場合も配列で渡します。",
        "フォームで値を送信する場合は、`Checkbox.Group` か `SegmentGroup` を使います。",
      ]}
      tables={[
        { title: "ToggleGroup.Root", note: "名前は aria-label で付けます。", rows: rootRows },
        { title: "ToggleGroup.Item", rows: itemRows },
      ]}
    />
  );
}

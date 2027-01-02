import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { SegmentGroup, SegmentGroupItem } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const segmentGroupRows: PropRow<typeof SegmentGroup>[] = [
  { name: "items", type: "SegmentGroupItem[]", signal: true, description: "選択肢（必須）" },
  {
    name: "label",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "グループの名前。表示しない場合は aria-label を指定する",
  },
  {
    name: "value",
    type: "string | null",
    signal: true,
    description: "選択中の値。onChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string", description: "最初に選択する値" },
  {
    name: "onChange",
    type: "(event: Event) => void",
    description: "選択したときに呼ぶ。値は event.target.value で読む",
  },
  { name: "name", type: "string", description: "フォームで送信する名前" },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "required", type: "boolean", default: "false", signal: true, description: "必須" },
  {
    name: "readonly",
    reactName: "readOnly",
    type: "boolean",
    default: "false",
    signal: true,
    description: "読み取り専用",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "すべての項目を無効にする",
  },
];
const segmentGroupItemRows: PropRow<(item: SegmentGroupItem) => unknown>[] = [
  { name: "label", type: "Child", reactType: "ReactNode", signal: true, description: "項目の名前" },
  { name: "value", type: "string", description: "項目の値" },
  { name: "disabled", type: "boolean", default: "false", description: "この項目だけを無効にする" },
];

export default function SegmentGroupScreen() {
  return (
    <ComponentPage
      name="SegmentGroup"
      description="項目を横に並べて 1 つを選択します。一覧とカードの切り替えや、短い選択肢が 2〜5 個の入力欄に使います。選択に合わせて下の内容を入れ替える場合は `Tabs` を使います。"
      examples={[
        sample("basic", { title: "表示の切り替え", layout: "stack" }),
        sample("field", { title: "フォーム", layout: "stack" }),
        sample("size", {
          title: "大きさ",
          note: "高さは、同じ大きさの `Input` や `Button` とそろいます。",
          layout: "stack",
        }),
      ]}
      cautions={["`Field` の中では、`label` ではなく `Field.Label` を使います。"]}
      tables={[
        { title: "SegmentGroup", rows: segmentGroupRows },
        {
          title: "SegmentGroupItem",
          note: "`items` に渡す選択肢です。",
          rows: segmentGroupItemRows,
        },
      ]}
    />
  );
}

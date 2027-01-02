import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Select } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const selectRows: PropRow<typeof Select>[] = [
  {
    name: "items",
    type: "(string | { label: string; value: string; disabled?: boolean })[]",
    signal: true,
    description: "選択肢（必須）。文字列だけを渡すと、名前と値が同じになる",
  },
  {
    name: "value",
    type: "string | null",
    signal: true,
    description: "選択中の値。未選択は null。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string | null", description: "最初に選択する値" },
  {
    name: "onValueChange",
    type: "(details: { value: string }) => void",
    description: "選択したときに呼ぶ",
  },
  { name: "placeholder", type: "string", signal: true, description: "未選択のときに表示する文" },
  {
    name: "clearable",
    type: "boolean",
    default: "false",
    description: "選択を解除するボタンを表示する",
  },
  {
    name: "name",
    type: "string",
    signal: true,
    description: "フォームで送信する名前。未選択の場合は送信しない",
  },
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
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];
const rootRows: PropRow<typeof Select.Root>[] = [
  {
    name: "collection",
    type: "ListCollection",
    signal: true,
    description: "選択肢（必須）。createListCollection で作る",
  },
  {
    name: "multiple",
    type: "boolean",
    default: "false",
    signal: true,
    description: "複数の項目を選択できるようにする",
  },
  { name: "value", type: "string[]", signal: true, description: "選択中の値" },
  {
    name: "defaultValue",
    type: "string[]",
    default: "[]",
    signal: true,
    description: "最初に選択する値",
  },
  {
    name: "onValueChange",
    type: "(details: { value: string[] }) => void",
    description: "選択したときに呼ぶ",
  },
];

export default function SelectScreen() {
  return (
    <ComponentPage
      name="Select"
      description="一覧から選択します。選択肢が 6 個以上の場合や、配置する場所が狭い場合に使います。選択肢が多く、検索が必要な場合は `Combobox` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("clearable", {
          title: "選択の解除",
          note: "`clearable` を指定すると、`onValueChange` の値が `null` になることがあります。",
          layout: "stack",
        }),
        sample("multiple", {
          title: "複数の選択",
          note: "複数の選択とグループ分けは、`Select.Root` から組み立てます。",
          layout: "stack",
        }),
        sample("size", { title: "大きさ", layout: "stack" }),
      ]}
      cautions={[
        "`Field` の外では、`aria-label` で名前を付けます。",
        "`Select.Root` の値は、1 つだけ選択する場合も配列です。",
      ]}
      tables={[
        { title: "Select", rows: selectRows },
        {
          title: "Select.Root",
          note: "上の表の name から disabled までと、次の props を指定できます。",
          rows: rootRows,
        },
      ]}
    />
  );
}

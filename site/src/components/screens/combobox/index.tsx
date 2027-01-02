import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Combobox } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const comboboxRows: PropRow<typeof Combobox>[] = [
  {
    name: "items",
    type: "(string | { label: string; value: string; disabled?: boolean })[]",
    signal: true,
    description: "候補（必須）",
  },
  {
    name: "keywords",
    type: "(item) => string",
    description: "よみがななど、画面に表示しない文字でも検索できるようにする",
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
    type: "(details: { value: string | null }) => void",
    description: "選択または解除したときに呼ぶ",
  },
  { name: "placeholder", type: "string", signal: true, description: "未入力のときに表示する文" },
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
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];
const rootRows: PropRow<typeof Combobox.Root>[] = [
  { name: "collection", type: "ListCollection", signal: true, description: "候補（必須）" },
  {
    name: "multiple",
    type: "boolean",
    default: "false",
    signal: true,
    description: "複数の項目を選択できるようにする",
  },
  {
    name: "allowCustomValue",
    type: "boolean",
    default: "false",
    signal: true,
    description: "候補にない文字も入力できるようにする",
  },
  { name: "value", type: "string[]", signal: true, description: "選択中の値" },
  {
    name: "onValueChange",
    type: "(details: { value: string[] }) => void",
    description: "選択または解除したときに呼ぶ",
  },
];
const inputRows: PropRow<typeof Combobox.Input>[] = [
  {
    name: "tags",
    type: "boolean",
    default: "false",
    description: "複数の選択で、選択した項目を枠の中に Tag で並べる",
  },
];

export default function ComboboxScreen() {
  return (
    <ComponentPage
      name="Combobox"
      description="入力した文字で候補を絞り込み、選択します。候補の数が多い場合に使います。候補にない文字を自由に追加する場合は `TagsInput` を使います。"
      examples={[
        sample("basic", {
          title: "基本",
          note: "`keywords` を指定すると、よみがなでも検索できます。",
          layout: "stack",
        }),
        sample("multiple", {
          title: "複数の選択",
          note: "複数の選択は、`Combobox.Root` から組み立てます。",
          layout: "stack",
        }),
        sample("custom", { title: "候補にない文字の入力", layout: "stack" }),
      ]}
      cautions={[
        "入力した文字をすべて消すと、選択が解除されます。`clearable` を指定しなくても、`onValueChange` の値が `null` になることがあります。",
        "`open` をアプリの状態で持つ場合は、`onOpenChange` を受け取ったら、すぐに反映します。遅らせると、フォーカスが元の欄に戻ることがあります。",
      ]}
      tables={[
        { title: "Combobox", rows: comboboxRows },
        {
          title: "Combobox.Root",
          note: "上の表の placeholder・name・size・invalid・disabled と、次の props を指定できます。候補と絞り込みの処理は、`useComboboxCollection` の戻り値をそのまま渡します。サーバーで検索する場合は使いません。",
          rows: rootRows,
        },
        { title: "Combobox.Input", rows: inputRows },
      ]}
    />
  );
}

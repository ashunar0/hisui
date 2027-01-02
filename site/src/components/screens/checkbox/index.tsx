import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Checkbox } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const checkboxRows: PropRow<typeof Checkbox>[] = [
  { name: "children", type: "Child", reactType: "ReactNode", signal: true, description: "ラベル" },
  {
    name: "description",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "ラベルの下に表示する補足文",
  },
  {
    name: "checked",
    type: "boolean",
    signal: true,
    description: "選択しているか。onChange と一緒に指定する",
  },
  { name: "defaultChecked", type: "boolean", default: "false", description: "最初の状態" },
  {
    name: "indeterminate",
    type: "boolean",
    default: "false",
    signal: true,
    description: "一部だけを選択している状態",
  },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];

export default function CheckboxScreen() {
  return (
    <ComponentPage
      name="Checkbox"
      description="項目を 1 つずつ選択します。複数の選択肢を並べる場合は `Checkbox.Group` で囲みます。設定のオンとオフをすぐに反映する場合は `Switch` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("description", { title: "補足文", layout: "stack" }),
        sample("group", { title: "複数の選択", layout: "stack" }),
        sample("indeterminate", {
          title: "すべて選択",
          note: "一部だけを選択している間は、`indeterminate` を指定します。",
          layout: "stack",
        }),
        sample("states", { title: "エラーと無効", layout: "stack" }),
      ]}
      cautions={[
        "ラベルを表示しない場合は、`aria-label` を指定します。",
        "リセットボタンのあるフォームで、値をアプリの状態で持つ場合は、リセットするときに状態も戻します。",
      ]}
      tables={[
        {
          title: "Checkbox",
          note: "input 要素の属性も指定できます。class と style は、ラベルを含む全体に付きます。",
          rows: checkboxRows,
        },
      ]}
    />
  );
}

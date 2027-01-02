import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Switch } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const switchRows: PropRow<typeof Switch>[] = [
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
    description: "オンかどうか。onChange と一緒に指定する",
  },
  { name: "defaultChecked", type: "boolean", default: "false", description: "最初の状態" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];

export default function SwitchScreen() {
  return (
    <ComponentPage
      name="Switch"
      description="設定のオンとオフを切り替えます。フォームの送信を待たずに反映する設定に使います。同意の確認や、複数の選択肢には `Checkbox` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("description", { title: "補足文", layout: "stack" }),
        sample("states", { title: "無効", layout: "stack" }),
      ]}
      cautions={["ラベルを表示しない場合は、`aria-label` を指定します。"]}
      tables={[
        {
          title: "Switch",
          note: "input 要素の属性も指定できます。class と style は、ラベルを含む全体に付きます。",
          rows: switchRows,
        },
      ]}
    />
  );
}

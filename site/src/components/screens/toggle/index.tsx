import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Toggle } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const toggleRows: PropRow<typeof Toggle>[] = [
  {
    name: "pressed",
    type: "boolean",
    signal: true,
    description: "オンかどうか。onPressedChange と一緒に指定する",
  },
  { name: "defaultPressed", type: "boolean", default: "false", description: "最初の状態" },
  {
    name: "onPressedChange",
    type: "(details: { pressed: boolean }) => void",
    description: "切り替えたときに呼ぶ",
  },
  {
    name: "label",
    type: "string",
    description: "アイコンだけを置く場合の名前。指定すると、正方形のボタンになる",
  },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];

export default function ToggleScreen() {
  return (
    <ComponentPage
      name="Toggle"
      description="押すたびにオンとオフが切り替わるボタンです。一覧の絞り込みなど、押すとすぐに反映される操作に使います。複数を並べる場合は `ToggleGroup` を使います。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("icon", { title: "アイコンだけのボタン" }),
        sample("size", { title: "大きさ" }),
      ]}
      cautions={[
        "オンとオフで、ボタンの文字を変えません。状態は、色と読み上げで伝わります。",
        "フォームで値を送信する場合は、`Switch` か `Checkbox` を使います。",
      ]}
      tables={[{ title: "Toggle", note: "button 要素の属性も指定できます。", rows: toggleRows }]}
    />
  );
}

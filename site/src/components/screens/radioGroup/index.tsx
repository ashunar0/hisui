import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { RadioGroup, RadioGroupItem } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const radioGroupRows: PropRow<typeof RadioGroup>[] = [
  { name: "items", type: "RadioGroupItem[]", signal: true, description: "選択肢（必須）" },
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
    description: "選択中の値。未選択は null。onChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string", description: "最初に選択する値" },
  {
    name: "onChange",
    type: "(event: Event) => void",
    description: "選択したときに呼ぶ。値は event.target.value で読む",
  },
  { name: "name", type: "string", description: "フォームで送信する名前" },
  {
    name: "orientation",
    type: '"horizontal" | "vertical"',
    default: '"vertical"',
    description: "項目を並べる向き",
  },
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
const radioGroupItemRows: PropRow<(item: RadioGroupItem) => unknown>[] = [
  { name: "label", type: "Child", reactType: "ReactNode", signal: true, description: "項目の名前" },
  { name: "value", type: "string", description: "項目の値" },
  {
    name: "description",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "名前の下に表示する補足文",
  },
  { name: "disabled", type: "boolean", default: "false", description: "この項目だけを無効にする" },
];

export default function RadioGroupScreen() {
  return (
    <ComponentPage
      name="RadioGroup"
      description="選択肢から 1 つを選択します。選択肢の文字が長い場合や、補足文を付ける場合に使います。短い選択肢には `SegmentGroup`、6 個以上の選択肢には `Select` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("description", { title: "補足文", layout: "stack" }),
        sample("horizontal", { title: "横並び", layout: "stack" }),
        sample("parts", {
          title: "ほかの入力欄との組み合わせ",
          note: "項目の間にほかのコンポーネントを置く場合は、`RadioGroup.Root` から組み立てます。",
          layout: "stack",
        }),
      ]}
      cautions={["`Field` の中では、`label` ではなく `Field.Label` を使います。"]}
      tables={[
        { title: "RadioGroup", rows: radioGroupRows },
        { title: "RadioGroupItem", note: "`items` に渡す選択肢です。", rows: radioGroupItemRows },
      ]}
    />
  );
}

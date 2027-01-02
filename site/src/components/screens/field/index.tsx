import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Field } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Field.Root>[] = [
  {
    name: "invalid",
    type: "boolean",
    default: "false",
    signal: true,
    description: "入力エラー。ErrorText を表示する",
  },
  {
    name: "required",
    type: "boolean",
    default: "false",
    signal: true,
    description: "必須。RequiredIndicator を表示する",
  },
  {
    name: "readonly",
    reactName: "readOnly",
    type: "boolean",
    default: "false",
    signal: true,
    description: "読み取り専用",
  },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
  { name: "id", type: "string", description: "入力欄の id。省略すると自動で付く" },
];
const labelRows: PropRow<typeof Field.Label>[] = [
  { name: "optional", type: "boolean", default: "false", description: "「任意」の印を表示する" },
];
const requiredIndicatorRows: PropRow<typeof Field.RequiredIndicator>[] = [
  {
    name: "children",
    type: "Child",
    reactType: "ReactNode",
    default: '"必須"',
    signal: true,
    description: "印の文字",
  },
];

export default function FieldScreen() {
  return (
    <ComponentPage
      name="Field"
      description="入力欄に、ラベル、補足文、エラー文を付けます。中に置いた入力欄には、必須や無効などの状態も反映されます。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("error", {
          title: "エラー",
          note: "エラー文は、`invalid` の間だけ表示されます。",
          layout: "stack",
        }),
        sample("states", { title: "任意・読み取り専用・無効", layout: "stack" }),
        sample("controls", { title: "ほかの入力欄", layout: "stack" }),
      ]}
      cautions={[
        "`Field.ErrorText` は、エラーがないときも置いておきます。エラーと同時に追加すると、Safari で読み上げられません。",
        "`Select` や `DatePicker` なども、`Field` の中に置く場合は、それぞれの `Label` ではなく `Field.Label` を使います。",
      ]}
      tables={[
        { title: "Field.Root", rows: rootRows },
        { title: "Field.Label", rows: labelRows },
        { title: "Field.RequiredIndicator", rows: requiredIndicatorRows },
        {
          title: "Field.Input・Field.Textarea",
          note: "props は `Input`、`Textarea` と同じです。`invalid` などを指定すると、`Field.Root` の値より優先されます。",
          rows: [],
        },
      ]}
    />
  );
}

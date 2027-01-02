import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { TimeInput } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const timeInputRows: PropRow<typeof TimeInput>[] = [
  {
    name: "value",
    type: "string",
    signal: true,
    description: '"09:30" の形の時刻。未入力は空の文字列。onValueChange と一緒に指定する',
  },
  { name: "defaultValue", type: "string", default: '""', description: "最初の値" },
  {
    name: "onValueChange",
    type: "(details: { value: string }) => void",
    description: "時刻が決まったときに呼ぶ",
  },
  { name: "min", type: "string", signal: true, description: '入力できる最初の時刻。"09:00" の形' },
  { name: "max", type: "string", signal: true, description: "入力できる最後の時刻" },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
];

export default function TimeInputScreen() {
  return (
    <ComponentPage
      name="TimeInput"
      description="時刻を文字で入力します。`930`、`9:30`、`9時半` のどれで入力しても、欄を離れると `09:30` になります。決まった時刻から選択する場合は `Select` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("limit", {
          title: "範囲の指定",
          note: "範囲外の時刻が入力されている間は、フォームを送信できません。",
          layout: "stack",
        }),
        sample("states", { title: "読み取り専用と無効", layout: "stack" }),
      ]}
      cautions={[
        "`onValueChange` は、欄を離れるか Enter を押したときに呼ばれます。入力の途中では呼ばれません。",
        "欄を離れた時点でエラーを表示する場合は、`onValueChange` で範囲を確認し、`Field.Root` の `invalid` と `Field.ErrorText` を指定します。",
        "範囲外の時刻も `onValueChange` に渡します。`noValidate` のフォームでは、アプリの側で検証します。",
      ]}
      tables={[
        { title: "TimeInput", note: "input 要素の属性も指定できます。", rows: timeInputRows },
      ]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { NumberInput } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const numberInputRows: PropRow<typeof NumberInput>[] = [
  {
    name: "value",
    type: "string",
    signal: true,
    description: "桁区切りのない数の文字列。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string", default: '""', description: "最初の値" },
  {
    name: "onValueChange",
    type: "(details: { value: string }) => void",
    description: "数字として読める間は、入力のたびに呼ぶ",
  },
  { name: "unit", type: "string", description: "枠の内側の右に表示する単位" },
  { name: "min", type: "number | string", signal: true, description: "最小の値" },
  { name: "max", type: "number | string", signal: true, description: "最大の値" },
  { name: "fractionDigits", type: "number", default: "0", description: "入力できる小数の桁数" },
  {
    name: "allowNegative",
    type: "boolean",
    default: "false",
    description: "マイナスの値を入力できるようにする",
  },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
];

export default function NumberInputScreen() {
  return (
    <ComponentPage
      name="NumberInput"
      description="金額や数量を入力する欄です。欄を離れると、桁区切りを付けて表示します。全角の数字や `¥1,234` のような表記も入力できます。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("fraction", { title: "小数", layout: "stack" }),
        sample("range", {
          title: "範囲の指定",
          note: "範囲外の値が入力されている間は、フォームを送信できません。",
          layout: "stack",
        }),
        sample("negative", {
          title: "マイナスの値",
          note: "`△1,234` のような表記も入力できます。",
          layout: "stack",
        }),
      ]}
      cautions={[
        '値は、桁区切りのない文字列です（`"1234567"`）。未入力は空の文字列になります。',
        "範囲外の値が入力された時点でエラーを表示する場合は、`onValueChange` で確認し、`Field.Root` の `invalid` と `Field.ErrorText` を指定します。",
        "範囲外の値も `onValueChange` に渡します。`noValidate` のフォームでは、アプリの側で検証します。",
      ]}
      tables={[
        { title: "NumberInput", note: "input 要素の属性も指定できます。", rows: numberInputRows },
      ]}
    />
  );
}

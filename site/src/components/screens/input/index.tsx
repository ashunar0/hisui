import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Input } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const inputRows: PropRow<typeof Input>[] = [
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  {
    name: "icon",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "枠の内側の左に表示するアイコン",
  },
  { name: "flushed", type: "boolean", default: "false", description: "枠をなくし、下線だけにする" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "defaultValue", type: "string | number", description: "最初の値" },
];

export default function InputScreen() {
  return (
    <ComponentPage
      name="Input"
      description="1 行の文字を入力する欄です。ラベルを付ける場合は、`Field` の中で `Field.Input` を使います。金額や数量の入力には `NumberInput` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("icon", { title: "アイコン付き", layout: "stack" }),
        sample("flushed", { title: "下線だけの入力欄", layout: "stack" }),
        sample("states", { title: "エラー・読み取り専用・無効", layout: "stack" }),
        sample("size", { title: "大きさ", layout: "stack" }),
      ]}
      cautions={[
        "`icon` は読み上げられません。何を入力する欄かは、ラベルか `aria-label` で伝えます。",
      ]}
      tables={[{ title: "Input", note: "input 要素の属性も指定できます。", rows: inputRows }]}
    />
  );
}

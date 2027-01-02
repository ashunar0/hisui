import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Textarea } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const textareaRows: PropRow<typeof Textarea>[] = [
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "defaultValue", type: "string | number", description: "最初の値" },
];

export default function TextareaScreen() {
  return (
    <ComponentPage
      name="Textarea"
      description="複数行の文字を入力する欄です。ラベルを付ける場合は、`Field` の中で `Field.Textarea` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("rows", { title: "行数の指定", layout: "stack" }),
        sample("states", { title: "エラー・読み取り専用・無効", layout: "stack" }),
      ]}
      tables={[
        { title: "Textarea", note: "textarea 要素の属性も指定できます。", rows: textareaRows },
      ]}
    />
  );
}

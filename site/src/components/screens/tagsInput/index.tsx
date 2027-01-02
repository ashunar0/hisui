import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { TagsInput } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const tagsInputRows: PropRow<typeof TagsInput>[] = [
  {
    name: "value",
    type: "string[]",
    signal: true,
    description: "タグの一覧。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string[]", default: "[]", description: "最初のタグ" },
  {
    name: "onValueChange",
    type: "(details: { value: string[] }) => void",
    description: "追加または削除したときに呼ぶ",
  },
  { name: "max", type: "number", description: "追加できる数" },
  {
    name: "name",
    type: "string",
    signal: true,
    description: "フォームで送信する名前。タグの数だけ、同じ名前で送信する",
  },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
];

export default function TagsInputScreen() {
  return (
    <ComponentPage
      name="TagsInput"
      description="入力した文字を、Enter や読点でタグとして追加します。候補から選択する場合は `Combobox` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("max", {
          title: "追加できる数",
          note: "上限を超えた文字は入力欄に残り、残っている間はフォームを送信できません。",
          layout: "stack",
        }),
        sample("validation", { title: "形式の確認", layout: "stack" }),
      ]}
      cautions={[
        "全角と半角、大文字と小文字は、別のタグとして扱います。",
        "メールアドレスなどの形式は確認しません。`onValueChange` で確認し、`Field.Root` の `invalid` と `Field.ErrorText` を指定します。",
      ]}
      tables={[
        { title: "TagsInput", note: "input 要素の属性も指定できます。", rows: tagsInputRows },
      ]}
    />
  );
}

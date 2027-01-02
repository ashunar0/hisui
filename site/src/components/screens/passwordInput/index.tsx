import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { PasswordInput } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const passwordInputRows: PropRow<typeof PasswordInput>[] = [
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "flushed", type: "boolean", default: "false", description: "枠をなくし、下線だけにする" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "defaultValue", type: "string", description: "最初の値" },
];

export default function PasswordInputScreen() {
  return (
    <ComponentPage
      name="PasswordInput"
      description="パスワードの入力欄です。右端のボタンで、文字の表示を切り替えます。"
      examples={[
        sample("login", { title: "ログイン", layout: "stack" }),
        sample("create", {
          title: "パスワードの設定",
          note: '`autocomplete="new-password"` を指定すると、ブラウザがパスワードの候補を提案します。',
          layout: "stack",
        }),
        sample("flushed", { title: "下線だけの入力欄", layout: "stack" }),
      ]}
      tables={[
        {
          title: "PasswordInput",
          note: "input 要素の属性も指定できます。",
          rows: passwordInputRows,
        },
      ]}
    />
  );
}

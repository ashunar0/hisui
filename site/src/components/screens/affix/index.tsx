import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Affix } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const affixRows: PropRow<typeof Affix>[] = [
  {
    name: "before",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "入力欄の前に置くもの。文字は、読み上げで入力欄の説明になる",
  },
  {
    name: "after",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "入力欄の後ろに置くもの",
  },
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg"',
    default: '"md"',
    description: "文字の大きさ。中の入力欄の size と同じ値を指定する",
  },
];

export default function AffixScreen() {
  return (
    <ComponentPage
      name="Affix"
      description="入力欄の枠の外に、単位・アイコン・ボタンを並べます。金額のように、数字の後ろに単位を 1 つ付ける場合は、`NumberInput` の `unit` を使います。"
      examples={[
        sample("text", { title: "前後の文字", layout: "stack" }),
        sample("button", { title: "ボタン", layout: "stack" }),
        sample("url", { title: "URL の一部の入力", layout: "stack" }),
      ]}
      cautions={[
        "`Input` と `Textarea` は、`Field.Input` と `Field.Textarea` を使います。単体の `Input` と `Textarea` には、前後の文字の説明が付きません。",
        "`Field` を無効にしても、前後に置いたボタンは無効になりません。ボタンにも `disabled` を指定します。",
      ]}
      tables={[{ title: "Affix", rows: affixRows }]}
    />
  );
}

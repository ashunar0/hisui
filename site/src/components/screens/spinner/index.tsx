import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Spinner } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const spinnerRows: PropRow<typeof Spinner>[] = [
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl"',
    default: '"md"',
    description: "大きさ",
  },
  {
    name: "label",
    type: "string",
    default: '"読み込み中"',
    description: "読み上げる文。画面には表示しない",
  },
];

export default function SpinnerScreen() {
  return (
    <ComponentPage
      name="Spinner"
      description="処理中であることを表示します。進み具合がわかる場合は `Progress`、読み込む内容の形がわかる場合は `Skeleton` を使います。"
      examples={[
        sample("size", { title: "大きさ" }),
        sample("text", { title: "文字との組み合わせ" }),
      ]}
      cautions={[
        '隣に「読み込み中」などの文字がある場合は、二重に読み上げないように `aria-hidden="true"` を指定します。',
        "ボタンの処理中の表示には、`Button` の `loading` を使います。",
      ]}
      tables={[{ title: "Spinner", rows: spinnerRows }]}
    />
  );
}

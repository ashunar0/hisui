import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Toaster, toaster } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const toasterRows: PropRow<typeof Toaster>[] = [
  {
    name: "label",
    type: "string",
    default: '"通知"',
    signal: true,
    description: "通知の一覧の名前。読み上げに使う",
  },
  {
    name: "closeLabel",
    type: "string",
    default: '"通知を閉じる"',
    signal: true,
    description: "閉じるボタンの名前。読み上げに使う",
  },
];
const toaster1Rows: PropRow<(options: Parameters<typeof toaster.create>[0]) => unknown>[] = [
  { name: "title", type: "Child", reactType: "ReactNode", signal: true, description: "見出し" },
  { name: "description", type: "Child", reactType: "ReactNode", signal: true, description: "説明" },
  { name: "action", type: "{ label: string; onClick: () => void }", description: "ボタン" },
  {
    name: "duration",
    type: "number",
    default: "5000",
    description: "表示する時間（ミリ秒）。loading は自動では消えない",
  },
];

export default function ToasterScreen() {
  return (
    <ComponentPage
      name="Toaster"
      description="操作の結果などの通知を、画面の端に表示します。`Toaster` をアプリに 1 つだけ置き、`toaster` の関数で表示します。画面に残す必要がある内容には `Alert` を使います。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("description", { title: "説明とボタン" }),
        sample("promise", {
          title: "処理中の通知",
          note: "`toaster.promise` は、処理の結果に合わせて表示を切り替えます。",
        }),
      ]}
      cautions={[
        "`Toaster` を置かないと、何も表示されません。",
        "入力エラーは、通知ではなく `Field.ErrorText` で表示します。",
      ]}
      tables={[
        { title: "Toaster", rows: toasterRows },
        {
          title: "toaster の関数に渡す値",
          note: "関数は `success`・`error`・`warning`・`info`・`loading` と、アイコンのない `create` です。",
          rows: toaster1Rows,
        },
      ]}
    />
  );
}

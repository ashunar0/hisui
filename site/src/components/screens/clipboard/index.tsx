import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Clipboard } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const clipboardRows: PropRow<typeof Clipboard>[] = [
  { name: "value", type: "string", signal: true, description: "コピーする文字列（必須）" },
  {
    name: "label",
    type: "string",
    default: '"コピー"',
    description:
      "アイコンだけのボタンの名前。同じ画面に複数置く場合は、コピーする内容がわかる名前にする",
  },
  {
    name: "copiedLabel",
    type: "string",
    default: '"コピーしました"',
    description: "コピーできたときに読み上げる文",
  },
  {
    name: "failedLabel",
    type: "string",
    default: '"コピーできませんでした"',
    description: "コピーできなかったときに読み上げる文",
  },
  {
    name: "timeout",
    type: "number",
    default: "1500",
    description: "結果のアイコンを表示する時間（ミリ秒）",
  },
];

export default function ClipboardScreen() {
  return (
    <ComponentPage
      name="Clipboard"
      description="文字列をコピーするボタンです。押すと、コピーの結果を 1.5 秒間アイコンで表示します。"
      examples={[
        sample("icon", { title: "アイコンだけのボタン" }),
        sample("text", { title: "文字付きのボタン", layout: "stack" }),
      ]}
      cautions={[
        "ブラウザの制限により、`https` でも `localhost` でもないページではコピーできません。",
        "サーバーから取得した文字列をコピーする場合や、結果を通知で表示する場合は、`@hisui-ui/hono/functions`（React 版は `@hisui-ui/react/functions`）の `useCopy` を使います。",
      ]}
      tables={[
        {
          title: "Clipboard",
          note: "`Button` の props（variant・size・disabled など）も指定できます。標準の種類は、文字がない場合は ghost、ある場合は solid です。",
          rows: clipboardRows,
        },
      ]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { PinInput } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const pinInputRows: PropRow<typeof PinInput>[] = [
  { name: "length", type: "number", default: "6", description: "桁数" },
  {
    name: "value",
    type: "string",
    signal: true,
    description: "入力した文字。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string", default: '""', description: "最初の値" },
  {
    name: "onValueChange",
    type: "(details: { value: string }) => void",
    description: "入力するたびに呼ぶ",
  },
  {
    name: "onValueComplete",
    type: "(details: { value: string }) => void",
    description: "すべての桁を入力したときに呼ぶ",
  },
  {
    name: "type",
    type: '"numeric" | "alphanumeric"',
    default: '"numeric"',
    description: "受け付ける文字。numeric は数字だけ、alphanumeric は英数字",
  },
  { name: "mask", type: "boolean", default: "false", description: "入力した文字を ● で表示する" },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
];

export default function PinInputScreen() {
  return (
    <ComponentPage
      name="PinInput"
      description="SMS やメールで届いた認証コードを、1 桁ずつのマスで入力します。貼り付けにも対応しています。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("complete", {
          title: "入力の完了",
          note: "すべての桁を入力すると、`onValueComplete` が呼ばれます。",
          layout: "stack",
        }),
        sample("type", { title: "英数字と伏せ字", layout: "stack" }),
      ]}
      cautions={[
        'SMS の自動入力が不要な場合は、`autocomplete="off"`（React 版は `autoComplete`）を指定します。',
      ]}
      tables={[{ title: "PinInput", note: "input 要素の属性も指定できます。", rows: pinInputRows }]}
    />
  );
}

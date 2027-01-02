import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { DatePicker } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof DatePicker.Root>[] = [
  {
    name: "selectionMode",
    type: '"single" | "range"',
    default: '"single"',
    description: "range は期間の選択",
  },
  {
    name: "value",
    type: "string[]",
    signal: true,
    description: "選択中の日付。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string[]", default: "[]", description: "最初の日付" },
  {
    name: "onValueChange",
    type: "(details: { value: string[] }) => void",
    description: "日付が決まったときに呼ぶ",
  },
  {
    name: "min",
    type: "string",
    signal: true,
    description: '選択できる最初の日。"2026-12-28" の形',
  },
  { name: "max", type: "string", signal: true, description: "選択できる最後の日" },
  {
    name: "name",
    type: "string",
    description: "フォームで送信する名前。期間は、同じ名前で開始日と終了日を順に送信する",
  },
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  { name: "required", type: "boolean", default: "false", signal: true, description: "必須" },
  {
    name: "readonly",
    reactName: "readOnly",
    type: "boolean",
    default: "false",
    signal: true,
    description: "読み取り専用",
  },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];
const inputRows: PropRow<typeof DatePicker.Input>[] = [
  {
    name: "index",
    type: "0 | 1",
    default: "0",
    description: "期間の入力欄の番号。開始日は 0、終了日は 1",
  },
];

export default function DatePickerScreen() {
  return (
    <ComponentPage
      name="DatePicker"
      description="日付や期間を、直接の入力とカレンダーで選択します。`2026/12/28` のほか、`2026年12月28日` や `12/28` の形でも入力できます。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("range", { title: "期間", layout: "stack" }),
        sample("limit", { title: "選択できる日の指定", layout: "stack" }),
        sample("time", {
          title: "日時",
          note: "時刻も入力する場合は、`TimeInput` と並べます。",
          layout: "stack",
        }),
      ]}
      cautions={[
        '値は `["2026-12-28"]` の形の配列です。期間は `[開始日, 終了日]` で、未入力の側は空の文字列になります。',
        "年を省略すると、過去の日付でも今年の日付になります。",
      ]}
      tables={[
        { title: "DatePicker.Root", rows: rootRows },
        { title: "DatePicker.Input", rows: inputRows },
      ]}
    />
  );
}

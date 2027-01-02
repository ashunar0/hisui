import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Command, CommandItem } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const commandRows: PropRow<typeof Command>[] = [
  { name: "items", type: "CommandItem[]", signal: true, description: "項目（必須）" },
  {
    name: "onSelect",
    type: "(details: { value: string }) => void",
    description: "項目を選択したときに呼ぶ",
  },
  {
    name: "keywords",
    type: "(item) => string",
    description: "よみがななど、画面に表示しない文字でも検索できるようにする",
  },
  {
    name: "filter",
    type: "boolean",
    default: "true",
    description:
      "サーバーで検索する場合は false にし、onInputValueChange を受け取って items を変更する",
  },
  {
    name: "loading",
    type: "boolean",
    default: "false",
    signal: true,
    description: "読み込み中。項目がない間は「読み込み中」と表示する",
  },
  {
    name: "inputValue",
    type: "string",
    signal: true,
    description: "入力した文字。onInputValueChange と一緒に指定する",
  },
  {
    name: "onInputValueChange",
    type: "(details: { inputValue: string }) => void",
    description: "入力するたびに呼ぶ",
  },
  { name: "placeholder", type: "string", signal: true, description: "未入力のときに表示する文" },
  {
    name: "emptyText",
    type: "string",
    default: '"該当する候補がありません"',
    description: "該当する項目がないときの文",
  },
  { name: "children", type: "(item) => Child", description: "項目の中身を変更する場合に渡す関数" },
];
const commandItemRows: PropRow<(item: CommandItem) => unknown>[] = [
  { name: "label", type: "string", description: "項目の名前" },
  { name: "value", type: "string", description: "項目の値" },
  { name: "group", type: "string", description: "同じ名前の項目を、見出しを付けてまとめる" },
  {
    name: "icon",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "名前の前に表示するアイコン",
  },
  { name: "keys", type: "string[]", description: "右端に表示するキー" },
  { name: "disabled", type: "boolean", default: "false", description: "無効" },
];

export default function CommandScreen() {
  return (
    <ComponentPage
      name="Command"
      description="操作やページを検索して実行する一覧です。`Dialog` の中に置くと、キーボードから開くコマンドパレットになります。"
      examples={[
        sample("dialog", {
          title: "コマンドパレット",
          note: "⌘K（Windows では Ctrl+K）でも開きます。",
        }),
        sample("basic", {
          title: "画面への埋め込み",
          note: "`keywords` を指定すると、よみがなでも検索できます。",
          layout: "stack",
        }),
      ]}
      cautions={[
        "`keys` は表示だけで、キーを押しても実行しません。キーで実行する処理は、`useHotkey` で登録します。",
        "項目をリンクにする場合は、`Command.Root` から組み立て、`Command.Item` に `asChild` で `a` を渡します。",
      ]}
      tables={[
        { title: "Command", rows: commandRows },
        { title: "CommandItem", note: "`items` に渡す項目です。", rows: commandItemRows },
      ]}
    />
  );
}

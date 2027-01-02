import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Menu } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Menu.Root>[] = [
  {
    name: "open",
    type: "boolean",
    signal: true,
    description: "開閉の状態。onOpenChange と一緒に指定する",
  },
  {
    name: "onOpenChange",
    type: "(details: { open: boolean }) => void",
    description: "開閉したときに呼ぶ",
  },
  {
    name: "onSelect",
    type: "(details: { value: string }) => void",
    description: "項目を選択したときに呼ぶ",
  },
  {
    name: "onTriggerValueChange",
    type: "(details: { value: string | null }) => void",
    description: "開いた範囲の value を受け取る。範囲が複数ある場合に使う",
  },
  {
    name: "closeOnSelect",
    type: "boolean",
    default: "true",
    signal: true,
    description: "項目を選択したときに閉じる",
  },
  {
    name: "positioning",
    type: "PositioningOptions",
    signal: true,
    description: '表示する位置（{ placement: "bottom-end" } など）',
  },
  {
    name: "aria-label",
    type: "string",
    signal: true,
    description: "メニューの名前。Menu.ContextTrigger を使う場合に指定する",
  },
];
const triggerRows: PropRow<typeof Menu.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "子の要素を使う。Button や Table.Row を置く場合に使う",
  },
  { name: "value", type: "string", signal: true, description: "範囲が複数ある場合に区別する値" },
];
const itemRows: PropRow<typeof Menu.Item>[] = [
  { name: "value", type: "string", signal: true, description: "項目の値（必須）" },
  { name: "onSelect", type: "() => void", description: "この項目を選択したときに呼ぶ" },
  { name: "tone", type: '"danger"', description: "削除などの危険な操作。文字を赤で表示する" },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
  {
    name: "closeOnSelect",
    type: "boolean",
    default: "true",
    signal: true,
    description: "選択したときに閉じる",
  },
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "子の要素を使う。リンクを置く場合に使う",
  },
];
const checkboxItemRows: PropRow<typeof Menu.CheckboxItem>[] = [
  { name: "value", type: "string", signal: true, description: "項目の値（必須）" },
  { name: "checked", type: "boolean", signal: true, description: "選択中かどうか（必須）" },
  {
    name: "onCheckedChange",
    type: "(checked: boolean) => void",
    description: "切り替えたときに呼ぶ",
  },
];
const radioItemGroupRows: PropRow<typeof Menu.RadioItemGroup>[] = [
  { name: "value", type: "string", signal: true, description: "選択中の項目の値" },
  {
    name: "onValueChange",
    type: "(details: { value: string }) => void",
    description: "選択したときに呼ぶ",
  },
];

export default function MenuScreen() {
  return (
    <ComponentPage
      name="Menu"
      description="ボタンを押すか、範囲を右クリックすると、操作の一覧を表示します。値を選択してフォームで送信する場合は `Select` を使います。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("context", {
          title: "右クリックのメニュー",
          note: "表の行を右クリックするか、タッチで長押しすると開きます。",
          layout: "full",
        }),
        sample("options", {
          title: "表示の設定",
          note: "`Menu.CheckboxItem` と `Menu.RadioItem` で、選択中の項目に印を付けます。",
        }),
        sample("nested", { title: "入れ子のメニュー" }),
      ]}
      cautions={[
        "右クリックできることは、画面からわかりません。同じ操作を「…」のボタンなどからもできるようにします。",
        "1 つの `Menu.Root` には、`Menu.Trigger` と `Menu.ContextTrigger` のどちらかだけを置きます。",
        "リンクの上で右クリックした場合も `Menu` が開くため、「新しいタブで開く」などのブラウザの項目は使えなくなります。",
      ]}
      tables={[
        { title: "Menu.Root", rows: rootRows },
        { title: "Menu.Trigger・Menu.ContextTrigger", rows: triggerRows },
        { title: "Menu.Item", rows: itemRows },
        { title: "Menu.CheckboxItem", rows: checkboxItemRows },
        { title: "Menu.RadioItemGroup", rows: radioItemGroupRows },
      ]}
    />
  );
}

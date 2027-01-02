import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { TreeView, TreeViewItem } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const treeViewRows: PropRow<typeof TreeView>[] = [
  { name: "items", type: "TreeViewItem[]", signal: true, description: "項目（必須）" },
  {
    name: "selectionMode",
    type: '"single" | "multiple"',
    default: '"single"',
    signal: true,
    description: "選択できる数",
  },
  {
    name: "selectedValue",
    type: "string[]",
    signal: true,
    description: "選択中の項目の値。onSelectionChange と一緒に指定する",
  },
  {
    name: "defaultSelectedValue",
    type: "string[]",
    default: "[]",
    signal: true,
    description: "最初に選択する項目の値",
  },
  {
    name: "onSelectionChange",
    type: "(details: { selectedValue: string[] }) => void",
    description: "選択したときに呼ぶ",
  },
  {
    name: "expandedValue",
    type: "string[]",
    signal: true,
    description: "開いている項目の値。onExpandedChange と一緒に指定する",
  },
  {
    name: "defaultExpandedValue",
    type: "string[]",
    default: "[]",
    signal: true,
    description: "最初に開く項目の値",
  },
  {
    name: "onExpandedChange",
    type: "(details: { expandedValue: string[] }) => void",
    description: "開閉したときに呼ぶ",
  },
  {
    name: "expandOnClick",
    type: "boolean",
    default: "true",
    signal: true,
    description: "行を押したときに開閉する",
  },
  {
    name: "loadChildren",
    type: "(item, { signal }) => Promise<TreeViewItem[]>",
    description: "中の項目を、開いたときに 1 回だけ読み込む",
  },
  {
    name: "onLoadChildrenError",
    type: "(details) => void",
    description: "読み込みに失敗したときに呼ぶ。もう一度開くと、読み込みをやり直す",
  },
  { name: "aria-label", type: "string", description: "一覧の名前" },
];
const treeViewItemRows: PropRow<(item: TreeViewItem) => unknown>[] = [
  { name: "label", type: "string", description: "項目の名前" },
  { name: "value", type: "string", description: "項目の値" },
  {
    name: "icon",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "名前の前に表示するアイコン",
  },
  { name: "children", type: "TreeViewItem[]", description: "中の項目" },
  { name: "disabled", type: "boolean", default: "false", description: "無効" },
];

export default function TreeViewScreen() {
  return (
    <ComponentPage
      name="TreeView"
      description="フォルダや勘定科目などの階層を、開閉しながら選択します。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("multiple", {
          title: "複数の選択",
          note: "⌘（Windows では Ctrl）か Shift を押しながらクリックすると、複数の項目を選択できます。",
          layout: "stack",
        }),
        sample("load", {
          title: "項目の読み込み",
          note: "`children` に空の配列を渡した項目は、開いたときに `loadChildren` で読み込みます。",
          layout: "stack",
        }),
        sample("link", {
          title: "リンク",
          note: "項目をリンクにする場合は、`TreeView.Root` から組み立てます。",
          layout: "stack",
        }),
      ]}
      cautions={[
        "行を押すと、選択と同時に開閉します。選択だけにする場合は、`expandOnClick={false}` を指定します。",
        "名前の変更は、F2 だけでなく、メニューなどからもできるようにします。F2 は画面からわからず、タッチでは押せません。",
      ]}
      tables={[
        { title: "TreeView", rows: treeViewRows },
        { title: "TreeViewItem", note: "`items` に渡す項目です。", rows: treeViewItemRows },
      ]}
    />
  );
}

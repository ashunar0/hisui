import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Drawer } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Drawer.Root>[] = [
  {
    name: "placement",
    type: '"right" | "left" | "bottom"',
    default: '"right"',
    description:
      "開く位置。left と right は画面の高さいっぱい、bottom は中身の高さに合わせて表示する",
  },
  {
    name: "open",
    type: "boolean",
    signal: true,
    description: "開閉の状態。onOpenChange と一緒に指定する",
  },
  { name: "defaultOpen", type: "boolean", default: "false", description: "最初の開閉の状態" },
  {
    name: "onOpenChange",
    type: "(details: { open: boolean }) => void",
    description: "開閉したときに呼ぶ",
  },
  {
    name: "closedby",
    type: '"any" | "closerequest" | "none"',
    default: '"any"',
    description:
      "閉じる操作。any は Esc と外側のクリック、closerequest は Esc だけ、none はどちらでも閉じない。modal が false の場合のデフォルトは closerequest",
  },
  {
    name: "modal",
    type: "boolean",
    default: "true",
    description: "false にすると、背面を操作できるまま開く",
  },
  {
    name: "unmountOnExit",
    type: "boolean",
    default: "false",
    description: "閉じている間は中身を描画しない",
  },
  {
    name: "initialFocusTo",
    type: "RefObject<HTMLElement | null>",
    description: "開いたときにフォーカスを移す要素。省略すると、最初の操作できる要素に移る",
  },
  {
    name: "returnFocusTo",
    type: "RefObject<HTMLElement | null>",
    description: "閉じたときに、開いたボタンがなくなっている場合に、フォーカスを移す要素",
  },
  { name: "id", type: "string", description: "Drawer.Content の id。省略すると自動で付く" },
];
const triggerRows: PropRow<typeof Drawer.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素を押して開閉する。Button を置く場合に使う",
  },
];
const closeButtonRows: PropRow<typeof Drawer.CloseButton>[] = [
  { name: "label", type: "string", default: '"閉じる"', description: "読み上げの名前" },
];

export default function DrawerScreen() {
  return (
    <ComponentPage
      name="Drawer"
      description="画面の端から開くパネルです。スマートフォンの目次や、項目の多い入力に使います。画面全体の左のメニューには、`AppShell` の `sidebarDrawer` を使います。"
      examples={[
        sample("form", {
          title: "フォーム",
          note: "`Drawer.Body` を使うと、見出しと `Drawer.Footer` を残して、本文だけがスクロールします。",
        }),
        sample("contents", {
          title: "目次",
          note: "リンクを `Drawer.CloseTrigger` で囲むと、押したときに閉じます。",
        }),
        sample("bottom", { title: "下から開くパネル" }),
      ]}
      cautions={[
        "`Drawer.Body` は、`Drawer.Content` の直下か、直下の `form` の直下に置きます。それより深い場所に置くと、全体がスクロールします。",
        "入力欄の間隔は付きません。`gap` などで指定します。",
        "`form` の中に置かないでください。中の入力欄で Enter を押したときに、外側のフォームが送信されます。",
      ]}
      tables={[
        { title: "Drawer.Root", rows: rootRows },
        { title: "Drawer.Trigger・Drawer.CloseTrigger", rows: triggerRows },
        {
          title: "Drawer.CloseButton",
          note: "右上の × のボタンです。`Drawer.Content` の直下の先頭に置きます。",
          rows: closeButtonRows,
        },
      ]}
    />
  );
}

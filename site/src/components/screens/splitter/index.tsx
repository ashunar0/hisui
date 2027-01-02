import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Splitter } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Splitter.Root>[] = [
  {
    name: "panels",
    type: "{ id: string; minSize?: number | string; maxSize?: number | string; collapsible?: boolean }[]",
    signal: true,
    description: "領域（必須）。左（上）から順に書く",
  },
  {
    name: "defaultSize",
    type: "(number | string)[]",
    signal: true,
    description: '最初の大きさ。数値は全体に対する割合（%）。"240px" や "20rem" も指定できる',
  },
  {
    name: "size",
    type: "(number | string)[]",
    signal: true,
    description: "大きさ。onResize と一緒に指定する",
  },
  {
    name: "onResize",
    type: "(details: { size: number[] }) => void",
    description: "大きさが変わるたびに呼ぶ",
  },
  {
    name: "onResizeEnd",
    type: "(details: { size: number[] }) => void",
    description: "ドラッグが終わったときに呼ぶ",
  },
  {
    name: "orientation",
    type: '"horizontal" | "vertical"',
    default: '"horizontal"',
    signal: true,
    description: "分割する向き。vertical は上下に分割する",
  },
  {
    name: "keyboardResizeBy",
    type: "number",
    signal: true,
    description: "矢印キーで動かす量（px）。省略すると 1%、Shift と一緒に押すと 10%",
  },
];
const panelRows: PropRow<typeof Splitter.Panel>[] = [
  { name: "id", type: "string", description: "panels に書いた id（必須）" },
];
const resizeTriggerRows: PropRow<typeof Splitter.ResizeTrigger>[] = [
  {
    name: "id",
    type: "string",
    description: '前後の領域の id を : でつなぐ（必須）。"list:detail" の形',
  },
  {
    name: "aria-label",
    type: "string",
    default: '"幅を調整"',
    description: "境界の名前。上下の分割では「高さを調整」になる",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "大きさを変更できないようにする",
  },
];

export default function SplitterScreen() {
  return (
    <ComponentPage
      name="Splitter"
      description="領域を分割し、境界をドラッグして大きさを変更できるようにします。"
      examples={[
        sample("basic", { title: "基本", layout: "full" }),
        sample("vertical", { title: "上下の分割", layout: "full" }),
        sample("collapsible", {
          title: "領域の非表示",
          note: "境界で Enter を押しても、表示と非表示を切り替えられます。",
          layout: "full",
        }),
      ]}
      cautions={[
        "高さは親の要素に合わせます。親の要素に高さを指定します。",
        "余白とスクロールは、`Splitter.Panel` ではなく、その中に置いた要素に指定します。",
        "大きさを保存する場合は `onResizeEnd` を使います。`onResize` は、ドラッグしている間も呼ばれます。",
      ]}
      tables={[
        { title: "Splitter.Root", rows: rootRows },
        { title: "Splitter.Panel", rows: panelRows },
        { title: "Splitter.ResizeTrigger", rows: resizeTriggerRows },
      ]}
    />
  );
}

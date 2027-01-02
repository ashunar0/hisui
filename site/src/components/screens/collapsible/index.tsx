import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Collapsible } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Collapsible.Root>[] = [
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
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "開閉できないようにする",
  },
];

export default function CollapsibleScreen() {
  return (
    <ComponentPage
      name="Collapsible"
      description="1 つの内容を開閉します。同じ種類の項目をいくつも並べる場合は `Accordion` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("form", { title: "詳細な設定", layout: "stack" }),
      ]}
      cautions={["入力エラーのある欄が閉じた中に隠れないように、エラーがある場合は開きます。"]}
      tables={[{ title: "Collapsible.Root", rows: rootRows }]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Accordion } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Accordion.Root>[] = [
  {
    name: "multiple",
    type: "boolean",
    default: "false",
    description: "複数の項目を同時に開けるようにする。false では、ほかの項目を開くと閉じる",
  },
  {
    name: "value",
    type: "string[]",
    signal: true,
    description: "開いている項目の値。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string[]", default: "[]", description: "最初に開く項目の値" },
  {
    name: "onValueChange",
    type: "(details: { value: string[] }) => void",
    description: "開閉したときに呼ぶ",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "すべての項目を開閉できないようにする",
  },
];
const itemRows: PropRow<typeof Accordion.Item>[] = [
  { name: "value", type: "string", description: "項目の値（必須）" },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "開閉できないようにする",
  },
];

export default function AccordionScreen() {
  return (
    <ComponentPage
      name="Accordion"
      description="複数の項目を縦に並べ、見出しを押して中身を開閉します。開閉する内容が 1 つの場合は `Collapsible` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("multiple", { title: "複数を同時に開く表示", layout: "stack" }),
      ]}
      tables={[
        { title: "Accordion.Root", rows: rootRows },
        { title: "Accordion.Item", rows: itemRows },
      ]}
    />
  );
}

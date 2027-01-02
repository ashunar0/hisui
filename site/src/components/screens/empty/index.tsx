import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Empty } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Empty.Root>[] = [
  {
    name: "variant",
    type: '"outline" | "plain"',
    default: '"outline"',
    description: "見た目の種類。outline は点線の枠で囲む",
  },
];
const titleRows: PropRow<typeof Empty.Title>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "h3 を作らず、子の要素を見出しの見た目にする",
  },
];

export default function EmptyScreen() {
  return (
    <ComponentPage
      name="Empty"
      description="データがない場合に、その理由と次の操作を表示します。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("plain", {
          title: "枠の中での表示",
          note: '`Card` や `Table` など、すでに枠がある場所では `variant="plain"` を指定します。',
          layout: "stack",
        }),
      ]}
      tables={[
        { title: "Empty.Root", rows: rootRows },
        { title: "Empty.Title", rows: titleRows },
      ]}
    />
  );
}

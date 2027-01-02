import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Card } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Card.Root>[] = [
  {
    name: "elevated",
    type: "boolean",
    default: "false",
    description: "影を付けて、背景から浮かせる",
  },
];
const titleRows: PropRow<typeof Card.Title>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "h3 を作らず、子の要素を見出しの見た目にする",
  },
];

export default function CardScreen() {
  return (
    <ComponentPage
      name="Card"
      description="関連する情報や操作を、1 つの枠にまとめます。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("elevated", { title: "影", layout: "stack" }),
        sample("footer", { title: "操作", layout: "stack" }),
      ]}
      cautions={[
        "`Card.Title` は `h3` です。ページの構成に合わせてレベルを変更する場合は、`asChild` で `h2` などを渡します。",
      ]}
      tables={[
        { title: "Card.Root", rows: rootRows },
        { title: "Card.Title", rows: titleRows },
      ]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Heading } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const headingRows: PropRow<typeof Heading>[] = [
  {
    name: "size",
    type: '"sm" | "md" | "lg"',
    default: '"md"',
    description: "大きさ。lg は h1、md は h2、sm は h3 になる",
  },
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "見出しの要素を作らず、子の要素を見出しの見た目にする",
  },
];

export default function HeadingScreen() {
  return (
    <ComponentPage
      name="Heading"
      description="ページとセクションの見出しです。`Card` や `Dialog` の中では、`Card.Title` や `Dialog.Title` を使います。"
      examples={[
        sample("size", { title: "大きさ", layout: "stack" }),
        sample("level", {
          title: "見出しのレベルの変更",
          note: "`asChild` で `h2` などを渡すと、大きさを変えずにレベルだけを変更できます。",
          layout: "stack",
        }),
      ]}
      tables={[{ title: "Heading", rows: headingRows }]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Separator } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const separatorRows: PropRow<typeof Separator>[] = [
  {
    name: "orientation",
    type: '"horizontal" | "vertical"',
    default: '"horizontal"',
    description: "線の向き。vertical は、横に並べた要素の間に置く",
  },
  {
    name: "decorative",
    type: "boolean",
    default: "true",
    description: "読み上げない。見出しなどがなく、線だけで内容を分ける場合は false にする",
  },
];

export default function SeparatorScreen() {
  return (
    <ComponentPage
      name="Separator"
      description="内容を区切る線です。`Menu` の中では `Menu.Separator` を使います。"
      examples={[
        sample("horizontal", { title: "横の線", layout: "stack" }),
        sample("vertical", { title: "縦の線" }),
      ]}
      cautions={["線の前後に余白は付きません。並べる側で指定します。"]}
      tables={[{ title: "Separator", rows: separatorRows }]}
    />
  );
}

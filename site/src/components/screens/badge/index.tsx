import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Badge } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const badgeRows: PropRow<typeof Badge>[] = [
  {
    name: "tone",
    type: '"neutral" | "primary" | "success" | "danger" | "warning" | "info"',
    signal: true,
    description: "色の意味",
  },
  {
    name: "variant",
    type: '"subtle" | "solid" | "outline"',
    default: '"subtle"',
    description: "見た目の種類",
  },
  { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
];

export default function BadgeScreen() {
  return (
    <ComponentPage
      name="Badge"
      description="状態や分類を表示します。選択した条件のように、解除できるものには `Tag` を使います。"
      examples={[
        sample("tone", { title: "色" }),
        sample("variant", { title: "種類" }),
        sample("size", { title: "大きさ" }),
      ]}
      cautions={["色だけでは状態が伝わりません。「承認待ち」などの文字を必ず入れます。"]}
      tables={[{ title: "Badge", rows: badgeRows }]}
    />
  );
}

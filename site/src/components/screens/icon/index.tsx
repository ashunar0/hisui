import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Icon } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const iconRows: PropRow<typeof Icon>[] = [
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl"',
    default: '"md"',
    description: "大きさ",
  },
];

export default function IconScreen() {
  return (
    <ComponentPage
      name="Icon"
      description="SVG のアイコンの大きさをそろえます。中には `svg` を 1 つ置きます。"
      examples={[
        sample("size", { title: "大きさ" }),
        sample("text", { title: "文字との組み合わせ" }),
      ]}
      cautions={[
        "アイコンの画像は含まれていません。React では lucide-react など、Hono では SVG を返すコンポーネントを用意します。",
        "アイコンは読み上げません。アイコンだけで意味を伝える場合は、`VisuallyHidden` で文字を加えます。ボタンには `IconButton` を使います。",
      ]}
      tables={[{ title: "Icon", rows: iconRows }]}
    />
  );
}

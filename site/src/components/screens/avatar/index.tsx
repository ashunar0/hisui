import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Avatar } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const avatarRows: PropRow<typeof Avatar>[] = [
  { name: "name", type: "string", signal: true, description: "利用者の名前（必須）" },
  { name: "src", type: "string", signal: true, description: "画像の URL" },
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl" | "2xl"',
    default: '"md"',
    description: "大きさ",
  },
  {
    name: "loading",
    type: '"lazy" | "eager"',
    description: "lazy にすると、画面に近づくまで画像を読み込まない",
  },
];

export default function AvatarScreen() {
  return (
    <ComponentPage
      name="Avatar"
      description="利用者の画像を表示します。画像がない場合と、読み込めない場合は、名前の先頭の 1 文字を表示します。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("size", { title: "大きさ" }),
        sample("list", { title: "名前との組み合わせ", layout: "stack" }),
      ]}
      cautions={[
        "標準では読み上げません。名前を隣に書かない場合は、`aria-label` に名前を指定します。",
      ]}
      tables={[{ title: "Avatar", rows: avatarRows }]}
    />
  );
}

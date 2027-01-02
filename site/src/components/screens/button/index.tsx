import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Button } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const buttonRows: PropRow<typeof Button>[] = [
  {
    name: "variant",
    type: '"solid" | "subtle" | "outline" | "surface" | "ghost" | "plain"',
    default: '"solid"',
    description: "見た目の種類",
  },
  {
    name: "tone",
    type: '"neutral" | "primary" | "success" | "danger" | "warning" | "info"',
    signal: true,
    description: "色の意味。省略すると、標準の色になる",
  },
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl"',
    default: '"md"',
    description: "大きさ",
  },
  {
    name: "loading",
    type: "boolean",
    default: "false",
    signal: true,
    description: "処理中。文字の代わりにアイコンを表示し、押しても onClick を呼ばない",
  },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素をボタンの見た目にする。リンクに使う",
  },
];

export default function ButtonScreen() {
  return (
    <ComponentPage
      name="Button"
      description="操作を実行するボタンです。アイコンだけのボタンには `IconButton` を使います。"
      examples={[
        sample("variant", { title: "種類" }),
        sample("tone", { title: "色" }),
        sample("size", { title: "大きさ" }),
        sample("loading", {
          title: "処理中と無効",
          note: "処理中は、フォーカスを残したまま押せなくなります。",
        }),
        sample("link", { title: "リンク" }),
      ]}
      tables={[
        {
          title: "Button",
          note: "button 要素の属性も指定できます。type は、省略すると button になります。",
          rows: buttonRows,
        },
      ]}
    />
  );
}

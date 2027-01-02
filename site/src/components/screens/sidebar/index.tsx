import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Sidebar } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const contentRows: PropRow<typeof Sidebar.Content>[] = [
  { name: "size", type: '"sm" | "md"', default: '"md"', description: "項目の高さ" },
];
const groupRows: PropRow<typeof Sidebar.Group>[] = [
  { name: "label", type: "Child", reactType: "ReactNode", signal: true, description: "見出し" },
];
const menuButtonRows: PropRow<typeof Sidebar.MenuButton>[] = [
  { name: "current", type: "boolean", default: "false", signal: true, description: "現在のページ" },
  {
    name: "unread",
    type: "boolean",
    default: "false",
    signal: true,
    description: "未読がある。太字で表示し、「未読あり」と読み上げる",
  },
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "a を作らず、子の要素を項目の見た目にする",
  },
];

export default function SidebarScreen() {
  return (
    <ComponentPage
      name="Sidebar"
      description="画面の左などに置くメニューです。画面全体の枠には `AppShell` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("size", {
          title: "項目の多いメニュー",
          note: '`size="sm"` を指定すると、項目の高さが詰まります。',
          layout: "stack",
        }),
      ]}
      cautions={[
        "同じ画面にほかの `nav` がある場合は、`aria-label` で区別します。",
        "ルーターの `Link` を使う場合は、`Sidebar.MenuButton` に `asChild` で渡します。`Link` が `aria-current` を付ける場合は、`current` を指定しなくても現在のページの見た目になります。",
      ]}
      tables={[
        { title: "Sidebar.Content", rows: contentRows },
        { title: "Sidebar.Group", rows: groupRows },
        { title: "Sidebar.MenuButton", note: "a 要素の属性も指定できます。", rows: menuButtonRows },
      ]}
    />
  );
}

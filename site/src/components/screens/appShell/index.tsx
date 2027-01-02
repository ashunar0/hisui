import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { AppShell } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof AppShell.Root>[] = [
  {
    name: "sidebarDrawer",
    type: "boolean",
    default: "false",
    description: "狭い画面では、左のメニューを隠し、ボタンで開くようにする",
  },
  {
    name: "sidebarOpen",
    type: "boolean",
    signal: true,
    description: "sidebarDrawer を指定した場合の開閉の状態。onSidebarOpenChange と一緒に指定する",
  },
  {
    name: "onSidebarOpenChange",
    type: "(details: { open: boolean }) => void",
    description: "開閉したときに呼ぶ",
  },
];
const sidebarTriggerRows: PropRow<typeof AppShell.SidebarTrigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素を押して開閉する。IconButton を置く場合に使う",
  },
];

export default function AppShellScreen() {
  return (
    <ComponentPage
      name="AppShell"
      description="画面全体の枠です。左のメニュー、本文、右の欄を並べ、それぞれの中だけをスクロールさせます。"
      examples={[
        sample("basic", {
          title: "左のメニュー",
          note: "`sidebarDrawer` を指定すると、幅が 48rem 未満の画面ではメニューを隠し、ボタンを押したときに左から開きます。",
          layout: "full",
        }),
        sample("panel", { title: "右の欄", layout: "full" }),
      ]}
      cautions={[
        "スクロールさせる内容は、`AppShell.Body` の中に置きます。余白は付かないため、使う側で指定します。",
        "`sidebarDrawer` を指定しない場合は、狭い画面でもメニューを横に並べます。",
        "中のリンクを押すと、メニューは閉じます。リンク以外で閉じる場合は `AppShell.SidebarCloseTrigger` を使います。",
      ]}
      tables={[
        { title: "AppShell.Root", rows: rootRows },
        {
          title: "AppShell.SidebarTrigger・AppShell.SidebarCloseTrigger",
          note: "広い画面では表示しません。",
          rows: sidebarTriggerRows,
        },
      ]}
    />
  );
}

import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { HoverCard } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof HoverCard.Root>[] = [
  {
    name: "openDelay",
    type: "number",
    default: "600",
    description: "マウスを乗せるか、フォーカスしてから表示するまでの時間（ミリ秒）",
  },
  {
    name: "closeDelay",
    type: "number",
    default: "300",
    description: "離れてから閉じるまでの時間（ミリ秒）",
  },
  {
    name: "positioning",
    type: "{ placement?: Placement }",
    description:
      '表示する位置（"top"、"bottom-start" など）。収まらない場合は、反対側などに表示する',
  },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "表示しない" },
  {
    name: "open",
    type: "boolean",
    signal: true,
    description: "開閉の状態。onOpenChange と一緒に指定する",
  },
  {
    name: "onOpenChange",
    type: "(details: { open: boolean }) => void",
    description: "開閉したときに呼ぶ",
  },
];
const triggerRows: PropRow<typeof HoverCard.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "a を作らず、子の要素に付ける。Link を置く場合に使う",
  },
];

export default function HoverCardScreen() {
  return (
    <ComponentPage
      name="HoverCard"
      description="リンクにマウスを乗せるか、キーボードでフォーカスすると、リンク先の情報を表示します。中にリンクやボタンも置けます。"
      examples={[
        sample("client", { title: "取引先の情報" }),
        sample("member", { title: "担当者の情報" }),
      ]}
      cautions={[
        "タッチでは表示されません。リンク先の画面でも確認できる情報だけを置きます。",
        "`HoverCard.Content` は `HoverCard.Trigger` のすぐ後ろに置きます。`p` の中には置けません。",
        "入力欄を置く場合は `Popover` を使います。`HoverCard` は、マウスが離れると閉じます。",
      ]}
      tables={[
        { title: "HoverCard.Root", rows: rootRows },
        { title: "HoverCard.Trigger", rows: triggerRows },
      ]}
    />
  );
}

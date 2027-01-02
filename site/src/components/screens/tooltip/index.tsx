import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Tooltip } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Tooltip.Root>[] = [
  {
    name: "openDelay",
    type: "number",
    default: "400",
    description: "マウスを乗せてから表示するまでの時間（ミリ秒）",
  },
  {
    name: "closeDelay",
    type: "number",
    default: "150",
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
const triggerRows: PropRow<typeof Tooltip.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素に付ける。Button や IconButton を置く場合に使う",
  },
];

export default function TooltipScreen() {
  return (
    <ComponentPage
      name="Tooltip"
      description="マウスを乗せるか、キーボードでフォーカスすると、ボタンの名前や短い補足を表示します。中にリンクやボタンを置く場合は `HoverCard` か `Popover` を使います。"
      examples={[
        sample("icon", { title: "アイコンだけのボタン" }),
        sample("kbd", { title: "キーの表示" }),
        sample("placement", { title: "表示する位置" }),
      ]}
      cautions={[
        "タッチでは表示されません。操作に必要な説明は、画面に直接書きます。",
        "アイコンだけのボタンには、`Tooltip` とは別に `label` を指定します。",
      ]}
      tables={[
        { title: "Tooltip.Root", rows: rootRows },
        { title: "Tooltip.Trigger", rows: triggerRows },
      ]}
    />
  );
}

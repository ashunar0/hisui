import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Popover } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Popover.Root>[] = [
  {
    name: "open",
    type: "boolean",
    signal: true,
    description: "開閉の状態。onOpenChange と一緒に指定する",
  },
  { name: "defaultOpen", type: "boolean", default: "false", description: "最初の開閉の状態" },
  {
    name: "onOpenChange",
    type: "(details: { open: boolean }) => void",
    description: "開閉したときに呼ぶ",
  },
  {
    name: "positioning",
    type: "{ placement?: Placement }",
    description:
      '表示する位置（"top"、"bottom-start" など）。収まらない場合は、反対側などに表示する',
  },
  {
    name: "anchor",
    type: "HTMLElement | RefObject<HTMLElement | null> | null",
    signal: true,
    description: "位置の基準にする要素。閉じると、この要素にフォーカスを移す",
  },
  { name: "id", type: "string", description: "Popover.Content の id。省略すると自動で付く" },
];
const triggerRows: PropRow<typeof Popover.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素を押して開閉する。Button を置く場合に使う",
  },
];

export default function PopoverScreen() {
  return (
    <ComponentPage
      name="Popover"
      description="ボタンを押すと、その近くに説明や入力欄を表示します。マウスを乗せるだけで表示する短い補足には `Tooltip`、リンク先の情報には `HoverCard` を使います。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("form", { title: "入力欄", note: "`Popover.CloseTrigger` を押すと閉じます。" }),
        sample("anchor", {
          title: "複数のボタンでの共用",
          note: "`Popover.Trigger` を置かず、押したボタンを `anchor` に渡します。",
        }),
      ]}
      cautions={["`p` や `button` の中には置けません。"]}
      tables={[
        { title: "Popover.Root", rows: rootRows },
        { title: "Popover.Trigger・Popover.CloseTrigger", rows: triggerRows },
      ]}
    />
  );
}

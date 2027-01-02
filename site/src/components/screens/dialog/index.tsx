import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Dialog } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Dialog.Root>[] = [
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
    name: "role",
    type: '"dialog" | "alertdialog"',
    default: '"dialog"',
    description: "削除の確認などでは alertdialog を指定する",
  },
  {
    name: "closedby",
    type: '"any" | "closerequest" | "none"',
    default: '"any"',
    description:
      "閉じる操作。any は Esc と外側のクリック、closerequest は Esc だけ、none はどちらでも閉じない。alertdialog と、modal が false の場合のデフォルトは closerequest",
  },
  {
    name: "modal",
    type: "boolean",
    default: "true",
    description: "false にすると、背面を操作できるまま開く",
  },
  {
    name: "unmountOnExit",
    type: "boolean",
    default: "false",
    description: "閉じている間は中身を描画しない",
  },
  {
    name: "initialFocusTo",
    type: "RefObject<HTMLElement | null>",
    description: "開いたときにフォーカスを移す要素。省略すると、最初の操作できる要素に移る",
  },
  {
    name: "returnFocusTo",
    type: "RefObject<HTMLElement | null>",
    description: "閉じたときに、開いたボタンがなくなっている場合に、フォーカスを移す要素",
  },
  { name: "id", type: "string", description: "Dialog.Content の id。省略すると自動で付く" },
];
const triggerRows: PropRow<typeof Dialog.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素を押して開閉する。Button を置く場合に使う",
  },
];
const closeButtonRows: PropRow<typeof Dialog.CloseButton>[] = [
  { name: "label", type: "string", default: '"閉じる"', description: "読み上げの名前" },
];

export default function DialogScreen() {
  return (
    <ComponentPage
      name="Dialog"
      description="画面の中央に開き、確認や入力を求めます。一覧を見ながら入力する場合や、項目が多い場合は `Drawer` を使います。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("form", {
          title: "フォーム",
          note: "`unmountOnExit` を指定すると、開くたびに入力欄が最初の値に戻ります。",
        }),
        sample("confirm", {
          title: "確認",
          note: '`role="alertdialog"` では、外側をクリックしても閉じません。',
        }),
      ]}
      cautions={[
        "`form` の中に置かないでください。中の入力欄で Enter を押したときに、外側のフォームが送信されます。",
        "削除などで、開いたボタンのある行が消える画面では、`returnFocusTo` を指定します。",
      ]}
      tables={[
        { title: "Dialog.Root", rows: rootRows },
        { title: "Dialog.Trigger・Dialog.CloseTrigger", rows: triggerRows },
        {
          title: "Dialog.CloseButton",
          note: "右上の × のボタンです。`Dialog.Content` の直下の先頭に置きます。",
          rows: closeButtonRows,
        },
      ]}
    />
  );
}

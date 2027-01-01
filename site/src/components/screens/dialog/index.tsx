import { ComponentPage, type PropRow } from "../../shared/componentPage";
import type { Dialog } from "../../../lib/library/ui";
import Basic from "./samples/basic.hono";
import basicHono from "./samples/basic.hono.tsx?raw";
import basicReact from "./samples/basic.react.tsx?raw";
import Form from "./samples/form.hono";
import formHono from "./samples/form.hono.tsx?raw";
import formReact from "./samples/form.react.tsx?raw";
import Confirm from "./samples/confirm.hono";
import confirmHono from "./samples/confirm.hono.tsx?raw";
import confirmReact from "./samples/confirm.react.tsx?raw";

const root: PropRow<typeof Dialog.Root>[] = [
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
    description: "閉じている間は中身を描画しない。開くたびに、入力欄が最初の値に戻る",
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
const trigger: PropRow<typeof Dialog.Trigger>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "button を作らず、子の要素を押して開閉する。Button を置く場合に使う",
  },
];
const close: PropRow<typeof Dialog.CloseButton>[] = [
  { name: "label", type: "string", default: '"閉じる"', description: "読み上げの名前" },
];

export const DialogScreen = () => (
  <ComponentPage
    name="Dialog"
    examples={[
      { title: "基本", Sample: Basic, hono: basicHono, react: basicReact },
      {
        title: "フォーム",
        note: "unmountOnExit を指定すると、開くたびに入力欄が最初の値に戻ります。",
        Sample: Form,
        hono: formHono,
        react: formReact,
      },
      {
        title: "確認",
        note: 'role="alertdialog" では、外側をクリックしても閉じません。',
        Sample: Confirm,
        hono: confirmHono,
        react: confirmReact,
      },
    ]}
    tables={[
      { title: "Dialog.Root", rows: root },
      { title: "Dialog.Trigger・Dialog.CloseTrigger", rows: trigger },
      {
        title: "Dialog.CloseButton",
        note: "右上の × のボタンです。Dialog.Content の直下の先頭に置きます。",
        rows: close,
      },
    ]}
  />
);

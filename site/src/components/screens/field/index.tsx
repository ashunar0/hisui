import { ComponentPage, type PropRow } from "../../shared/componentPage";
import type { Field } from "../../../lib/library/ui";
import Basic from "./samples/basic.hono";
import basicHono from "./samples/basic.hono.tsx?raw";
import basicReact from "./samples/basic.react.tsx?raw";
import Error from "./samples/error.hono";
import errorHono from "./samples/error.hono.tsx?raw";
import errorReact from "./samples/error.react.tsx?raw";
import States from "./samples/states.hono";
import statesHono from "./samples/states.hono.tsx?raw";
import statesReact from "./samples/states.react.tsx?raw";
import Controls from "./samples/controls.hono";
import controlsHono from "./samples/controls.hono.tsx?raw";
import controlsReact from "./samples/controls.react.tsx?raw";

const root: PropRow<typeof Field.Root>[] = [
  {
    name: "invalid",
    type: "boolean",
    default: "false",
    signal: true,
    description: "入力エラー。ErrorText を表示する",
  },
  {
    name: "required",
    type: "boolean",
    default: "false",
    signal: true,
    description: "必須。RequiredIndicator を表示する",
  },
  {
    name: "readonly",
    reactName: "readOnly",
    type: "boolean",
    default: "false",
    signal: true,
    description: "読み取り専用。",
  },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
  { name: "id", type: "string", description: "入力欄の id。省略すると自動で付く" },
];
const label: PropRow<typeof Field.Label>[] = [
  {
    name: "optional",
    type: "boolean",
    default: "false",
    description: "「任意」の印を表示する。required の欄では表示しない",
  },
];
const indicator: PropRow<typeof Field.RequiredIndicator>[] = [
  {
    name: "children",
    type: "Child",
    default: '"必須"',
    signal: true,
    description: "印の文字。React 版の型は ReactNode",
  },
];
const input: PropRow<typeof Field.Input>[] = [
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  { name: "flushed", type: "boolean", default: "false", description: "枠をなくし、下線だけにする" },
  {
    name: "icon",
    type: "Child",
    signal: true,
    description: "枠の内側の左に表示するアイコン。React 版の型は ReactNode",
  },
  {
    name: "invalid",
    type: "boolean",
    signal: true,
    description: "入力エラー。Field.Root の値より優先する",
  },
  { name: "defaultValue", type: "string | number", description: "最初の値" },
];
const textarea: PropRow<typeof Field.Textarea>[] = [
  { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "大きさ" },
  {
    name: "invalid",
    type: "boolean",
    signal: true,
    description: "入力エラー。Field.Root の値より優先する",
  },
  { name: "defaultValue", type: "string | number", description: "最初の値" },
];

export const FieldScreen = () => (
  <ComponentPage
    name="Field"
    examples={[
      { title: "基本", Sample: Basic, hono: basicHono, react: basicReact, layout: "stack" },
      {
        title: "エラー",
        note: "エラー文は、invalid の間だけ表示されます。",
        Sample: Error,
        hono: errorHono,
        react: errorReact,
        layout: "stack",
      },
      {
        title: "任意・読み取り専用・無効",
        Sample: States,
        hono: statesHono,
        react: statesReact,
        layout: "stack",
      },
      {
        title: "ほかの入力欄",
        note: "Field の中に置いた入力欄には、ラベル、補足文、エラー文と、必須や無効の状態が反映されます。",
        Sample: Controls,
        hono: controlsHono,
        react: controlsReact,
        layout: "stack",
      },
    ]}
    tables={[
      { title: "Field.Root", rows: root },
      { title: "Field.Label", rows: label },
      { title: "Field.RequiredIndicator", rows: indicator },
      { title: "Field.Input", note: "input 要素の属性も指定できます。", rows: input },
      { title: "Field.Textarea", note: "textarea 要素の属性も指定できます。", rows: textarea },
    ]}
  />
);

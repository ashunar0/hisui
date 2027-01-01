import { ComponentPage, type PropRow } from "../../shared/componentPage";
import type { Button } from "../../../lib/library/ui";
import Emphasis from "./samples/emphasis.hono";
import emphasisHono from "./samples/emphasis.hono.tsx?raw";
import emphasisReact from "./samples/emphasis.react.tsx?raw";
import Tone from "./samples/tone.hono";
import toneHono from "./samples/tone.hono.tsx?raw";
import toneReact from "./samples/tone.react.tsx?raw";
import Size from "./samples/size.hono";
import sizeHono from "./samples/size.hono.tsx?raw";
import sizeReact from "./samples/size.react.tsx?raw";
import Loading from "./samples/loading.hono";
import loadingHono from "./samples/loading.hono.tsx?raw";
import loadingReact from "./samples/loading.react.tsx?raw";
import Link from "./samples/link.hono";
import linkHono from "./samples/link.hono.tsx?raw";
import linkReact from "./samples/link.react.tsx?raw";

const rows: PropRow<typeof Button>[] = [
  {
    name: "emphasis",
    type: '"solid" | "subtle" | "outline" | "surface" | "ghost" | "plain"',
    default: '"solid"',
    description: "見た目の種類",
  },
  {
    name: "tone",
    type: '"neutral" | "accent" | "success" | "danger" | "warning" | "info"',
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

export const ButtonScreen = () => (
  <ComponentPage
    name="Button"
    examples={[
      { title: "種類", Sample: Emphasis, hono: emphasisHono, react: emphasisReact },
      { title: "色", Sample: Tone, hono: toneHono, react: toneReact },
      { title: "大きさ", Sample: Size, hono: sizeHono, react: sizeReact },
      {
        title: "処理中と無効",
        note: "処理中は、フォーカスを残したまま押せなくなります。",
        Sample: Loading,
        hono: loadingHono,
        react: loadingReact,
      },
      { title: "リンク", Sample: Link, hono: linkHono, react: linkReact },
    ]}
    tables={[
      {
        title: "Button",
        note: "button 要素の属性も指定できます。type は、省略すると button になります。",
        rows,
      },
    ]}
  />
);

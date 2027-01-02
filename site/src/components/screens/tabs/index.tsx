import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Tabs } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Tabs.Root>[] = [
  {
    name: "value",
    type: "string",
    signal: true,
    description: "選択中のタブの値。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "string", description: "最初に選択するタブの値" },
  {
    name: "onValueChange",
    type: "(details: { value: string }) => void",
    description: "切り替えたときに呼ぶ",
  },
  {
    name: "variant",
    type: '"subtle" | "plain"',
    default: '"subtle"',
    description: "見た目の種類。plain は、選択中のタブに下線を表示する",
  },
  {
    name: "orientation",
    type: '"horizontal" | "vertical"',
    default: '"horizontal"',
    description: "タブを並べる向き",
  },
  {
    name: "activationMode",
    type: '"automatic" | "manual"',
    default: '"automatic"',
    description:
      "automatic は矢印キーで移動したとき、manual は Enter かスペースを押したときに切り替える",
  },
];
const triggerRows: PropRow<typeof Tabs.Trigger>[] = [
  {
    name: "value",
    type: "string",
    signal: true,
    description: "タブの値（必須）。Tabs.Trigger と Tabs.Content で同じ値にする",
  },
];

export default function TabsScreen() {
  return (
    <ComponentPage
      name="Tabs"
      description="同じ画面の中で、表示する内容を切り替えます。別のページに移動する場合はリンクを使います。"
      examples={[
        sample("basic", { title: "基本", layout: "full" }),
        sample("plain", { title: "下線の表示", layout: "full" }),
        sample("controlled", { title: "値の指定", layout: "full" }),
      ]}
      cautions={[
        "`Tabs.Content` に余白は付きません。使う側で指定します。",
        "`Tabs.Indicator` は `Tabs.List` の直下に置きます。",
        '切り替えたときに読み込みが必要な場合は、`activationMode="manual"` を指定します。矢印キーで移動しただけでは切り替わりません。',
      ]}
      tables={[
        { title: "Tabs.Root", rows: rootRows },
        { title: "Tabs.Trigger・Tabs.Content", rows: triggerRows },
      ]}
    />
  );
}

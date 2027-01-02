import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Fieldset } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const rootRows: PropRow<typeof Fieldset.Root>[] = [
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    signal: true,
    description: "中の入力欄とボタンをすべて無効にする",
  },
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
];
const legendRows: PropRow<typeof Fieldset.Legend>[] = [
  { name: "optional", type: "boolean", default: "false", description: "「任意」の印を表示する" },
];
const requiredIndicatorRows: PropRow<typeof Fieldset.RequiredIndicator>[] = [
  {
    name: "children",
    type: "Child",
    reactType: "ReactNode",
    default: '"必須"',
    signal: true,
    description: "印の文字",
  },
];

export default function FieldsetScreen() {
  return (
    <ComponentPage
      name="Fieldset"
      description="住所や振込先のような、複数の入力欄を 1 つの見出しでまとめます。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("disabled", {
          title: "一括での無効化",
          note: "無効の間は、中の入力欄の値をフォームで送信しません。",
          layout: "stack",
        }),
        sample("error", { title: "エラー", layout: "stack" }),
      ]}
      cautions={[
        "`invalid` と `required` は表示だけを変えます。中の入力欄には、それぞれに指定します。",
        "`disabled` を指定すると、中の入力欄に `disabled={false}` を指定しても無効のままになります。",
      ]}
      tables={[
        { title: "Fieldset.Root", rows: rootRows },
        {
          title: "Fieldset.Legend",
          note: "見出しです。`Fieldset.Root` の先頭に置きます。",
          rows: legendRows,
        },
        { title: "Fieldset.RequiredIndicator", rows: requiredIndicatorRows },
      ]}
    />
  );
}

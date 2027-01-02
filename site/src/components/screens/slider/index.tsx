import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Slider } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const sliderRows: PropRow<typeof Slider>[] = [
  {
    name: "value",
    type: "number[]",
    signal: true,
    description: "1 つの値は [50]、範囲は [20, 80]。onValueChange と一緒に指定する",
  },
  { name: "defaultValue", type: "number[]", default: "[min]", description: "最初の値" },
  {
    name: "onValueChange",
    type: "(details: { value: number[] }) => void",
    description: "値が変わるたびに呼ぶ",
  },
  {
    name: "onValueChangeEnd",
    type: "(details: { value: number[] }) => void",
    description: "動かし終わったときに呼ぶ",
  },
  { name: "min", type: "number", default: "0", description: "最小の値" },
  { name: "max", type: "number", default: "100", description: "最大の値" },
  { name: "step", type: "number", default: "1", description: "値の間隔" },
  {
    name: "label",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "線の上に表示する名前。Field の中では Field.Label を使う",
  },
  { name: "showValue", type: "boolean", default: "false", description: "現在の値を表示する" },
  {
    name: "marks",
    type: "(number | { value: number; label: Child })[]",
    description: "線の下に表示する目盛り",
  },
  {
    name: "formatOptions",
    type: "Intl.NumberFormatOptions",
    description: "数字の形式。読み上げにも使う",
  },
  {
    name: "name",
    type: "string",
    description: "フォームで送信する名前。範囲は、同じ名前で下限と上限を順に送信する",
  },
  { name: "invalid", type: "boolean", default: "false", signal: true, description: "入力エラー" },
  {
    name: "readonly",
    reactName: "readOnly",
    type: "boolean",
    default: "false",
    signal: true,
    description: "読み取り専用",
  },
  { name: "disabled", type: "boolean", default: "false", signal: true, description: "無効" },
];

export default function SliderScreen() {
  return (
    <ComponentPage
      name="Slider"
      description="つまみを動かして、おおよその値を選択します。正確な数字が必要な場合は `NumberInput` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("range", {
          title: "範囲の選択",
          note: "`value` に 2 つ渡すと、下限と上限を選択できます。",
          layout: "stack",
        }),
        sample("field", { title: "フォーム", layout: "stack" }),
      ]}
      cautions={[
        "値は、1 つの場合も配列で渡します（`[50]`）。",
        "`onValueChange` は、動かしている間も呼ばれます。検索や保存には `onValueChangeEnd` を使います。",
      ]}
      tables={[{ title: "Slider", rows: sliderRows }]}
    />
  );
}

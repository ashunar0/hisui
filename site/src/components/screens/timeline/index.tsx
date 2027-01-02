import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Timeline } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const itemRows: PropRow<typeof Timeline.Item>[] = [
  {
    name: "state",
    type: '"done" | "current" | "rejected" | "waiting"',
    default: '"waiting"',
    signal: true,
    description: "状態。完了、進行中、差し戻し、未着手の順",
  },
];

export default function TimelineScreen() {
  return (
    <ComponentPage
      name="Timeline"
      description="承認経路のように、決まった順番で進む段階と、その進み具合を表示します。入力画面の手順には `Steps` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "stack" }),
        sample("detail", { title: "日時と担当者", layout: "stack" }),
      ]}
      cautions={["丸の色と形は読み上げません。状態は「承認済み」などの文字でも書きます。"]}
      tables={[{ title: "Timeline.Item", rows: itemRows }]}
    />
  );
}

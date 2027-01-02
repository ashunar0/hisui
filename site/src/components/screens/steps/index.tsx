import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Steps } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const stepsRows: PropRow<typeof Steps>[] = [
  { name: "steps", type: "Child[]", reactType: "ReactNode[]", description: "段階の名前（必須）" },
  {
    name: "step",
    type: "number",
    signal: true,
    description: "現在の段階。onStepChange と一緒に指定する",
  },
  { name: "defaultStep", type: "number", default: "0", description: "最初の段階" },
  {
    name: "onStepChange",
    type: "(details: { step: number }) => void",
    description: "段階を押して移動したときに呼ぶ",
  },
  {
    name: "linear",
    type: "boolean",
    default: "true",
    description: "false にすると、段階を押して移動できる",
  },
];
const contentRows: PropRow<typeof Steps.Content>[] = [
  { name: "index", type: "number", description: "表示する段階（必須）。0 から数える" },
];

export default function StepsScreen() {
  return (
    <ComponentPage
      name="Steps"
      description="入力や設定の手順と、現在の段階を表示します。承認経路などの記録には `Timeline` を使います。"
      examples={[
        sample("basic", { title: "基本", layout: "full" }),
        sample("free", {
          title: "段階の移動",
          note: "`linear={false}` を指定すると、段階を押して移動できます。",
          layout: "full",
        }),
      ]}
      cautions={["`step` は 0 から数えます。段階の数と同じ値にすると、すべて完了になります。"]}
      tables={[
        { title: "Steps", rows: stepsRows },
        { title: "Steps.Content", rows: contentRows },
      ]}
    />
  );
}

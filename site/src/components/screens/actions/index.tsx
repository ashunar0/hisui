import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Actions } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const actionsRows: PropRow<typeof Actions>[] = [
  { name: "align", type: '"start" | "end" | "between"', default: '"end"', description: "横の位置" },
];

export default function ActionsScreen() {
  return (
    <ComponentPage
      name="Actions"
      description="フォームの末尾などで、ボタンを横に並べます。`Dialog` や `Card` の中では、それぞれの `Footer` を使います。"
      examples={[
        sample("end", { title: "右寄せ", layout: "full" }),
        sample("between", { title: "両端", layout: "full" }),
        sample("start", { title: "左寄せ", layout: "full" }),
      ]}
      tables={[{ title: "Actions", rows: actionsRows }]}
    />
  );
}

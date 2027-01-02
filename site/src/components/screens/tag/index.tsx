import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Tag } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const removeRows: PropRow<typeof Tag.Remove>[] = [
  { name: "aria-label", type: "string", description: "ボタンの名前（必須）" },
];
const groupRows: PropRow<typeof Tag.Group>[] = [
  {
    name: "returnFocusTo",
    type: "RefObject<HTMLElement | null>",
    description: "最後の Tag を外したときに、フォーカスを移す要素。省略すると Tag.Group に移る",
  },
];

export default function TagScreen() {
  return (
    <ComponentPage
      name="Tag"
      description="選択した条件や項目を表示します。状態を示すだけの場合は `Badge` を使います。"
      examples={[
        sample("basic", { title: "基本" }),
        sample("removable", {
          title: "絞り込みの条件",
          note: "`Tag.Group` は、Tag を外したあとのフォーカスを次の Tag に移します。",
        }),
      ]}
      cautions={["`Tag.Remove` の `aria-label` には、何を外すのかまで書きます。"]}
      tables={[
        { title: "Tag.Remove", rows: removeRows },
        { title: "Tag.Group", rows: groupRows },
      ]}
    />
  );
}

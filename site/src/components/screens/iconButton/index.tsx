import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { IconButton } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const iconButtonRows: PropRow<typeof IconButton>[] = [
  { name: "label", type: "string", description: "操作の名前。読み上げに使う（必須）" },
  {
    name: "variant",
    type: '"solid" | "subtle" | "outline" | "surface" | "ghost" | "plain"',
    default: '"ghost"',
    description: "見た目の種類",
  },
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl"',
    default: '"md"',
    description: "大きさ",
  },
  { name: "round", type: "boolean", default: "false", description: "円形にする" },
];

export default function IconButtonScreen() {
  return (
    <ComponentPage
      name="IconButton"
      description="アイコンだけの正方形のボタンです。操作の名前を `label` で必ず指定します。"
      examples={[
        sample("variant", { title: "種類" }),
        sample("round", { title: "丸いボタン" }),
        sample("size", {
          title: "大きさ",
          note: "中のアイコンの大きさは、ボタンに合わせて変わります。",
        }),
      ]}
      cautions={[
        "`label` は画面に表示されません。意味が伝わりにくいアイコンには、`Tooltip` で名前を表示します。",
      ]}
      tables={[
        {
          title: "IconButton",
          note: "`Button` の props（tone・loading・disabled など）も指定できます。",
          rows: iconButtonRows,
        },
      ]}
    />
  );
}

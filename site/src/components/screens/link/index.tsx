import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Link } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const linkRows: PropRow<typeof Link>[] = [
  {
    name: "asChild",
    type: "boolean",
    default: "false",
    description: "子の要素をリンクの見た目にする。ルーターの Link や button に使う",
  },
];

export default function LinkScreen() {
  return (
    <ComponentPage
      name="Link"
      description="文や表の中に置くリンクです。文字の大きさと太さは、周りの文字に合わせて表示します。ボタンの見た目にする場合は、`Button` の `asChild` を使います。"
      examples={[
        sample("text", { title: "文の中のリンク", layout: "stack" }),
        sample("button", {
          title: "ページを移動しない操作",
          note: "`asChild` で `button` を渡すと、リンクの見た目のボタンになります。",
          layout: "stack",
        }),
      ]}
      tables={[{ title: "Link", note: "a 要素の属性も指定できます。", rows: linkRows }]}
    />
  );
}

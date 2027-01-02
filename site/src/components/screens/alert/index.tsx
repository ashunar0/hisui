import { ComponentPage, defineSamples, type PropRow } from "../../shared/componentPage";
import type { Alert } from "../../../lib/library/ui";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

const alertRows: PropRow<typeof Alert>[] = [
  {
    name: "tone",
    type: '"neutral" | "primary" | "success" | "danger" | "warning" | "info"',
    signal: true,
    description: "色の意味。アイコンも変わる",
  },
  {
    name: "variant",
    type: '"surface" | "outline"',
    default: '"surface"',
    description: "見た目の種類",
  },
  { name: "title", type: "Child", reactType: "ReactNode", signal: true, description: "見出し" },
  {
    name: "actions",
    type: "Child",
    reactType: "ReactNode",
    signal: true,
    description: "本文の下に置くボタン",
  },
  { name: "icon", type: "boolean", default: "true", description: "アイコンを表示する" },
];
const listRows: PropRow<typeof Alert.List>[] = [
  {
    name: "as",
    type: '"ul" | "ol"',
    default: '"ul"',
    description: "番号を付ける場合は ol を指定する",
  },
];

export default function AlertScreen() {
  return (
    <ComponentPage
      name="Alert"
      description="画面に残しておく必要がある、注意やエラーを表示します。操作の結果だけを短く伝える場合は `Toaster` を使います。"
      examples={[
        sample("tone", { title: "色", layout: "stack" }),
        sample("variant", { title: "種類", layout: "stack" }),
        sample("actions", { title: "箇条書きとボタン", layout: "stack" }),
      ]}
      tables={[
        { title: "Alert", rows: alertRows },
        { title: "Alert.List", rows: listRows },
      ]}
    />
  );
}

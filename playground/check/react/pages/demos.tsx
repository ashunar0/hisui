// 説明ページのデモを、部品ごとに全部並べる。case は src/screens/docs/components/demos/ のフォルダ名。order.mjs が使う
import type { ComponentType } from "react";

const files = import.meta.glob<{ default?: ComponentType }>(
  "@/screens/docs/components/demos/*/*.tsx",
);
const name = new URLSearchParams(location.search).get("case");
const demos: ComponentType[] = [];
// CSS が読まれる順番が毎回同じになるよう、1 つずつ読む
if (new URLSearchParams(location.search).get("page") === "demos")
  for (const [path, load] of Object.entries(files)) {
    if (!path.includes(`/demos/${name}/`)) continue;
    const { default: Demo } = await load();
    if (Demo) demos.push(Demo);
  }

export default function Page() {
  return (
    <div style={{ display: "grid", gap: 32 }}>
      {demos.map((Demo, i) => (
        <div key={i}>
          <Demo />
        </div>
      ))}
    </div>
  );
}

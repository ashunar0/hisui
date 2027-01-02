import { ComponentPage, defineSamples } from "../../shared/componentPage";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

export default function KbdScreen() {
  return (
    <ComponentPage
      name="Kbd"
      description="キーボードのキーを表示します。組み合わせは、キーごとに 1 つずつ置きます。"
      examples={[sample("basic", { title: "基本", layout: "stack" })]}
      tables={[
        {
          title: "Kbd",
          note: "固有の props はありません。kbd 要素の属性を指定できます。",
          rows: [],
        },
      ]}
    />
  );
}

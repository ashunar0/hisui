import { ComponentPage, defineSamples } from "../../shared/componentPage";

const sample = defineSamples(
  import.meta.glob("./samples/*.hono.tsx", { eager: true, import: "default" }),
  import.meta.glob("./samples/*.tsx", { eager: true, import: "default", query: "?raw" }),
);

export default function VisuallyHiddenScreen() {
  return (
    <ComponentPage
      name="VisuallyHidden"
      description="画面には表示せず、スクリーンリーダーだけに伝える文です。"
      examples={[
        sample("basic", {
          title: "基本",
          note: "この見本は「請求書 未読 3 件」と読み上げられます。",
        }),
      ]}
      cautions={[
        "リンクやボタンを入れないでください。フォーカスの位置が見えなくなります。",
        "アイコンだけのボタンの名前には、`IconButton` の `label` を使います。",
      ]}
      tables={[
        {
          title: "VisuallyHidden",
          note: "固有の props はありません。span 要素の属性を指定できます。",
          rows: [],
        },
      ]}
    />
  );
}

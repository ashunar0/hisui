# @hisui-ui/hono

hisui のデザインが付いた Hono JSX の UI コンポーネント。[design-css](https://github.com/ashunar0/design-css) のコンポーネントに、hisui の色・書体・角丸などを設定している。React で使う場合は `@hisui-ui/react` をインストールする。

## インストール

```bash
npm install @hisui-ui/hono hono
```

- `hono` は 5.0.6 以上にする。それより前のバージョンでは、入力中に Dialog が閉じることがある
- `tsconfig.json` に `"jsx": "react-jsx"` と `"jsxImportSource": "hono/jsx"` を指定する

## 使い方

CSS を読み込む。`styles.css` を最初に書く。

```css
/* src/app.css */
@import "@hisui-ui/hono/styles.css";
@import "@hisui-ui/hono/page.css";
```

`styles.css` には、コンポーネントの見た目、hisui のデザイン、書体（Wix Madefor Text）が入っている。`page.css` は省略できる。ページの背景・文字と、アプリで書いたリンクやボタンのフォーカスの枠を、hisui の値にする。

Tailwind CSS 4 を使う場合は、次の順に書く。`tailwind.css` を読み込むと、`text-fg-muted`・`bg-surface`・`rounded-md` など、hisui の値を使うクラスが追加される。

```css
@import "@hisui-ui/hono/styles.css";
@import "tailwindcss";
@import "@hisui-ui/hono/page.css";
@import "@hisui-ui/hono/tailwind.css";
```

コンポーネントは、すべて `@hisui-ui/hono` から import する。

```tsx
import { Button, Field } from "@hisui-ui/hono";

export function NameForm() {
  return (
    <form>
      <Field.Root required>
        <Field.Label>
          拠点名
          <Field.RequiredIndicator />
        </Field.Label>
        <Field.Input name="name" />
      </Field.Root>
      <Button type="submit">保存</Button>
    </form>
  );
}
```

ダークモードにする場合は、`<html>` に `data-theme="dark"` を付ける。

## コンポーネント

design-css の 61 個のコンポーネントと関数を、すべて同じ名前で使える。一覧と使い方は、[@design-css/hono の README](https://github.com/ashunar0/design-css/tree/main/packages/hono#readme) にある。CSS の読み込みは、上の書き方に読み替える。

塗りのボタンと選択中の色は、hisui のプライマリーカラー（ティール）になる。黒いボタンにする場合は、`<Button tone="neutral">` を指定する。

## 見た目の変更

`styles.css` のあとに読み込む CSS の `@layer ui.design` で、CSS 変数の値を変える。変数の一覧は、[@design-css/styles の README](https://github.com/ashunar0/design-css/tree/main/packages/styles#readme) にある。

```css
@layer ui.design {
  :root,
  [data-theme] {
    --ui-button-radius: 9999px;
  }
}
```

## CLI の hisui-ui との違い

`hisui-ui` は、コンポーネントのソースをプロジェクトにコピーする CLI で、0.4.0 が最後のバージョン。コンポーネントの書き方と CSS 変数の名前（`--hs-*` から `--ui-*`）が違うため、このパッケージに替えるには、アプリの修正が必要になる。

## ライセンス

MIT。アイコンの形に使っている [Lucide](https://lucide.dev) のライセンスは、`THIRD_PARTY_LICENSES` にある。

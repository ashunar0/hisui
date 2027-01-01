# @hisui-ui/react

hisui のデザインが付いた React の UI コンポーネント。[design-css](https://github.com/ashunar0/design-css) のコンポーネントに、hisui の色・書体・角丸などを設定している。Hono JSX で使う場合は `@hisui-ui/hono`をインストールする。

## インストール

```bash
npm install @hisui-ui/react react react-dom
```

- React は 19 以上にする

## 使い方

CSS を読み込む。`styles.css` を最初に書く。

```css
/* src/app.css */
@import "@hisui-ui/react/styles.css";
@import "@hisui-ui/react/page.css";
```

`styles.css` には、コンポーネントの見た目、hisui のデザイン、書体（Wix Madefor Text）が入っている。`page.css` は省略できる。ページの背景・文字と、アプリで書いたリンクやボタンのフォーカスの枠を、hisui の値にする。

Tailwind CSS 4 を使う場合は、次の順に書く。`tailwind.css` を読み込むと、`text-fg-muted`・`bg-surface`・`rounded-md` など、hisui の値を使うクラスが追加される。

```css
@import "@hisui-ui/react/styles.css";
@import "tailwindcss";
@import "@hisui-ui/react/page.css";
@import "@hisui-ui/react/tailwind.css";
```

コンポーネントは、すべて `@hisui-ui/react` から import する。

```tsx
import { Button, Field } from "@hisui-ui/react";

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

design-css のコンポーネントと関数は、すべて同じ名前で使える。一覧と使い方は、[@design-css/react の README](https://github.com/ashunar0/design-css/tree/main/packages/react#readme) にある。

hisui で追加しているもの:

| 名前 | 用途 |
|---|---|
| `Empty` | データがないときの表示 |
| `Splitter`（`useSplitter`） | 境界をドラッグして大きさを変えるパネル |
| `TreeView`（`createTreeCollection`） | フォルダのように開閉できる階層の一覧 |

## CLI の hisui-ui との違い

`hisui-ui` は、コンポーネントのソースをプロジェクトにコピーする CLI で、0.4.0 が最後のバージョン。コンポーネントの書き方と CSS 変数の名前（`--hs-*` から `--ui-*`）が違うため、このパッケージに替えるには、アプリの修正が必要になる。

## ライセンス

MIT。アイコンの形に使っている [Lucide](https://lucide.dev) のライセンスは、`THIRD_PARTY_LICENSES` にある。

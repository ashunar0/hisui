# design-css への載せ替え

hisui を、design-css のコンポーネントに hisui のデザインを付けて配るライブラリにする計画。構成と決定事項をまとめる（2027-01-01）。使い方は [packages/react](../packages/react/README.md) と [packages/hono](../packages/hono/README.md) の README にある。

## 構成

アプリが読み込むのは hisui だけで、design-css は hisui の依存として入る。

```tsx
import { Button, Dialog, Empty, Field } from "@hisui-ui/react"; // Hono は "@hisui-ui/hono"
```

```css
@import "@hisui-ui/react/styles.css"; /* コンポーネント・hisui のデザイン・書体 */
@import "tailwindcss";
@import "@hisui-ui/react/page.css"; /* 省略可 */
@import "@hisui-ui/react/tailwind.css"; /* 省略可 */
```

| 場所 | 内容 |
|---|---|
| `packages/react` | design-css の React 版をすべて公開し直し、hisui だけのコンポーネントを足す |
| `packages/hono` | 同じものの Hono 版。hisui だけのコンポーネントは React 版から自動で変換する。React 版だけのもの（Splitter・TreeView）は、`scripts/build-packages.mjs` の `REACT_ONLY` に理由と一緒に書き、JS も CSS も入れない |
| `packages/css/design.css` | hisui のデザイン。色・書体・角丸などの値 |
| `packages/css/adjustments.css` | 値では表せない hisui の見た目。ラベルの文字色と、下線だけの入力欄のフォーカスの色 |
| `packages/css/components/` | hisui だけのコンポーネントの CSS |
| `examples/react`・`examples/hono` | 動作確認用のアプリ。Button・Field・Dialog・Empty を使った同じ画面 |

CSS は、ビルドのときに React 版と Hono 版の両方のパッケージに入れる。同じ名前のコンポーネントを hisui に書くと、design-css のものより優先される。

`@hisui-ui/react` が直接使う `@zag-js/*` は、design-css と同じバージョンに固定する。2 つのバージョンが入ると、重なった一覧を閉じる順番を間違えるおそれがある。design-css を更新するときに一緒に変える。

Splitter の境界は、線が 1px のまま、マウスで前後 4px、タッチで前後 12px までつかめる。タッチでは、境界に接した小さいボタンの押せる部分が減るので、画面側で離して置く。

## CLI の hisui との違い

Button の種類・色・大きさ、Dialog、Empty はほぼ同じ見た目になった。残る違いは、design-css で決定済みの動作によるもの。

| 場所 | CLI の hisui | パッケージ |
|---|---|---|
| 必須の印 | 赤い `*` | 「必須」のバッジ |
| 任意の印 | 文字だけ | 薄い背景のバッジ |
| 読み取り専用の入力欄 | 通常と同じ枠 | 点線の枠 |
| 処理中の Button | 文字の左に表示し、幅が広がる | 文字を隠して中央に表示し、幅は変わらない |
| CSS の大きさ（`examples/` の画面、gzip） | 14.0 KB | 26.7 KB（全コンポーネント分） |

CSS は、使うコンポーネントの分だけを読み込む形にもできる。あとから足せるので、まだ入れていない。

## 決定事項

| 項目 | 決定 | 理由 |
|---|---|---|
| npm の名前 | `@hisui-ui/react` と `@hisui-ui/hono` | 今の CLI の `hisui-ui` と名前がつながる。`@hisui/…` はほかの人が取得済み。1 つにまとめると、Hono のアプリに React が入る |
| パッケージの形 | design-css の全コンポーネントを公開し直し、CSS は両方のパッケージに入れる | アプリに入れるものが 1 つで済む |
| 書き方が変わる 12 コンポーネント | design-css の書き方に合わせ、アプリを書き換える | 使用箇所が少ない。互換のためのコンポーネントを保守し続けずに済む |
| Heading | 作らない | Tailwind で同じことが書ける |
| design-css にない見た目 | `flushed`（Input・Field.Input・PasswordInput）と Table の `size="sm"` を design-css に足す。Card の `sm`・`subtle`、Badge の `surface`・`xs`、Pagination の `tone` は足さず、画面を変える | 複数の画面で使うものだけを残す |
| Splitter と TreeView | React 版だけを作る | 使っているのが React の画面だけ。Hono 版は、使う画面が出てきたときに作る |
| CLI と 0.4.0 | 取得元を `v0.4.0` のタグに固定して公開し、CLI はこれで最後にする | 準備した修正が利用者に届き、main を自由に整理できる。2027-01-01 に npm で公開した。0.3.0 以前の CLI は今も main から取得するので、`src/` と `registry/` を変更・削除すると、その利用者に影響する |

hisui だけにあるコンポーネントのうち、Empty・Splitter・TreeView 以外は、使う画面が出てきたときに作る。

## 公開の手順

`packages/react` と `packages/hono` は、いつも同じバージョンで公開する。0.x の間は、使う側の修正が必要な変更で 2 番目の数字、それ以外で 3 番目の数字を上げる。

1. 両方の `package.json` の `version` を上げ、`examples/` の `.tgz` のファイル名も合わせる
2. `pnpm build:packages --pack` で、公開するファイルを `packages/.tarballs/` に作る
3. リポジトリの外のアプリに `.tgz` を入れ、型チェックとビルドが通ることを確認する
4. main に push し、`.tgz` を指定して `npm publish` を実行する

design-css を上げるときは、`@zag-js/*` のバージョンと、`packages/css/design.css` にない変数が増えていないかも確認する。

## 確認した内容

- リポジトリの外のアプリで、インストール、型チェック、ビルドができる（pnpm と npm）。Hono のアプリに React は入らない
- Empty・Button・Field・Dialog の画像が、React 版と Hono 版で light・dark とも一致する（処理中のアイコンの回転の位置を除く）
- Dialog の開閉とフォーカスの戻り、Splitter と TreeView のキーボードとマウスの操作（Chromium・Firefox・WebKit）
- Hono の実際のアプリを CLI の hisui から載せ替え、サーバーでの描画とフォームの操作を確認した

## 未確認の内容

- 実機の Safari・iPhone・Android、読み上げソフト
- Next.js などでの、React 版のサーバーでの描画

Chromium の React 版では、Dialog を開いた直後（待ち時間なし）の Esc で閉じない。CLI の hisui でも同じ。

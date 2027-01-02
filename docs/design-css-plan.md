# design-css への載せ替え

hisui を、design-css のコンポーネントに hisui のデザインを付けて配るライブラリにする計画。構成と決定事項をまとめる（2027-01-02 更新）。使い方は [packages/react](../packages/react/README.md) と [packages/hono](../packages/hono/README.md) の README にある。

## 構成

アプリが読み込むのは hisui だけで、design-css は hisui の依存として入る。

```tsx
import { Button, Dialog, Field, TreeView } from "@hisui-ui/react"; // Hono は "@hisui-ui/hono"
```

```css
@import "@hisui-ui/react/styles.css"; /* コンポーネント・hisui のデザイン・書体 */
@import "tailwindcss";
@import "@hisui-ui/react/page.css"; /* 省略可 */
@import "@hisui-ui/react/tailwind.css"; /* 省略可 */
```

| 場所 | 内容 |
|---|---|
| `packages/react`・`packages/hono` | design-css のコンポーネントと関数を、すべて同じ名前で公開し直す。hisui だけのコンポーネントはない |
| `packages/css/design.css` | hisui のデザイン。色・書体・角丸など、コンポーネント全般に共通する値だけを書く |
| `packages/css/button.css` など | コンポーネントごとの、design-css の標準と違うところ。`@layer ui.design` に書く |
| `packages/css/styles.css` | 上の CSS と書体を読み込む入口 |
| `examples/react`・`examples/hono` | 動作確認用のアプリ。`/` は Button・Field・Dialog・Empty、`/workbench` は Splitter と TreeView の画面 |

CSS は、ビルドのときに React 版と Hono 版の両方のパッケージに入れる。

選択中の項目の文字色を `@layer ui.design` で変える場合は、`@media not (forced-colors: active)` で囲む。囲まないと、ハイコントラスト表示のための文字色も上書きされ、選択中の項目が読めなくなる。

## CLI の hisui との違い

Button の種類と大きさ、Dialog は、ほぼ同じ見た目になる。違いは次のとおり。

| 場所 | CLI の hisui | パッケージ |
|---|---|---|
| 塗りのボタンと選択中の色 | 黒（ダークでは白） | ティール |
| Heading の大きさ | 標準は 18px | `sm` 16px、`md` 20px、`lg` 24px |
| 必須の印 | 赤い `*` | 「必須」のバッジ |
| 任意の印 | 文字だけ | 薄い背景のバッジ |
| 読み取り専用の入力欄 | 通常と同じ枠 | 点線の枠 |
| 処理中の Button | 文字の左に表示し、幅が広がる | 文字を隠して中央に表示し、幅は変わらない |
| CSS の大きさ（`examples/react` の画面、gzip） | 14.0 KB | 33.0 KB（全コンポーネント分） |

CSS は、使うコンポーネントの分だけを読み込む形にもできる。あとから足せるので、まだ入れていない。

## 決定事項

| 項目 | 決定 | 理由 |
|---|---|---|
| npm の名前 | `@hisui-ui/react` と `@hisui-ui/hono` | 今の CLI の `hisui-ui` と名前がつながる。`@hisui/…` はほかの人が取得済み。1 つにまとめると、Hono のアプリに React が入る |
| パッケージの形 | design-css の全コンポーネントを公開し直し、CSS は両方のパッケージに入れる | アプリに入れるものが 1 つで済む |
| 書き方が変わる 12 コンポーネント | design-css の書き方に合わせ、アプリを書き換える | 使用箇所が少ない。互換のためのコンポーネントを保守し続けずに済む |
| 用意するコンポーネント | UI ライブラリとして揃っているべきものを用意する。使う画面があるかどうかでは決めない | 使う側が、足りないコンポーネントを自分で作らずに済む |
| Empty・Splitter・TreeView | 0.1.0 では hisui に置いていたが、0.2.0 で design-css のものに替えた | 動作の修正が 1 か所で済み、React 版と Hono 版で同じものが揃う |
| 塗りのボタンと選択中の色 | 黒から、プライマリーカラーのティールに変える。props と変数の名前も `accent` から `primary` にする | design-css 0.2.0 の決まりに合わせる |
| 入力欄の枠 | 薄いまま変えない | hisui の見た目として残す |
| design-css にない見た目 | `flushed`（Input・Field.Input・PasswordInput）と Table の `size="sm"` を design-css に足す。Card の `sm`・`subtle`、Badge の `surface`・`xs`、Pagination の `tone` は足さず、画面を変える | 複数の画面で使うものだけを残す |
| CLI と 0.4.0 | 取得元を `v0.4.0` のタグに固定して公開し、CLI はこれで最後にする | 準備した修正が利用者に届き、main を自由に整理できる。2027-01-01 に npm で公開した。0.3.0 以前の CLI は今も main から取得するので、`src/` と `registry/` を変更・削除すると、その利用者に影響する |

CLI の hisui にだけあるコンポーネントを用意するかどうかも、上の基準で決める。

## 公開の手順

`packages/react` と `packages/hono` は、いつも同じバージョンで公開する。0.x の間は、使う側の修正が必要な変更で 2 番目の数字、それ以外で 3 番目の数字を上げる。

1. 両方の `package.json` の `version` を上げ、`examples/` の `.tgz` のファイル名も合わせる
2. `pnpm build:packages --pack` で、公開するファイルを `packages/.tarballs/` に作る
3. リポジトリの外のアプリに `.tgz` を入れ、型チェックとビルドが通ることを確認する
4. main に push し、`.tgz` を指定して `npm publish` を実行する

design-css を上げるときは、両方の `package.json` と `pnpm-workspace.yaml` の `minimumReleaseAgeExclude` のバージョンを変え、`pnpm install` で lockfile を更新する。`packages/css/design.css` に書く必須の変数が増えていないかも確認する。

## 確認した内容

- リポジトリの外のアプリで、インストール、型チェック、ビルドができる（pnpm と npm）。Hono のアプリに React は入らない
- design-css 0.1.2 にもある 39 個のコンポーネントの画像を、0.1.0 と比べた（light・dark、幅 1280px・390px）。違いは、ティールになった色と、Tabs の選択中のタブの角丸だけ
- 0.2.0 で加わった 22 個のコンポーネントの画像が、React 版と Hono 版で一致する（light・dark、幅 1280px・390px）
- Splitter の開閉とドラッグ、TreeView の選択と名前の変更（React 版と Hono 版、Chromium）
- ハイコントラスト表示で、Sidebar・TreeView・Select・Combobox・Menu・Command の項目と選択中の印が読める（Chromium での再現）。Select と Combobox の、選択中の無効な項目にカーソルがある場合は読みにくい
- Dialog の開閉とフォーカスの戻り、Splitter と TreeView のキーボードとマウスの操作（Chromium・Firefox・WebKit、0.1.0）
- Hono の実際のアプリを CLI の hisui から載せ替え、サーバーでの描画とフォームの操作を確認した（0.1.0）

## 未確認の内容

- 実機の Safari・iPhone・Android、読み上げソフト
- Next.js などでの、React 版のサーバーでの描画

Chromium の React 版では、Dialog を開いた直後（待ち時間なし）の Esc で閉じない。CLI の hisui でも同じ。

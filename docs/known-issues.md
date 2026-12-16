# 残っている問題

直したら、その行を消す。

## 決める必要があるもの

- Chart の系列の色は、状態の色（success など）の流用。「成功」「エラー」と読まれるおそれがある。グラフ専用のトークンを作るか
- Button と IconButton は、`loading` か、`asChild` と `disabled` の組み合わせを Server Component から使うと、エラーになる。押下を止める関数をサーバー側で渡すため。0.3.0 ではこのまま出し、`"use client"` にするか、分けるかはあとで決める（0.2.0 の `loading` も同じ）

## 動作

- ColorPicker の hex の入力欄は、何も変えずにフォーカスを外しても `onValueChangeEnd` を呼ぶ
- 開発中に React の StrictMode を使うと、Menu のサブメニューが開かない。本番のビルドでは開く。Ark UI の動きで、hisui の 0.3.0 での変更とは関係ない（推測。Ark UI だけの画面では確かめていない）
- `Menu.Arrow` を置いた Menu は、項目が多いと画面からはみ出す。スクロールさせると矢印が切り取られるため、高さの上限を付けていない
- `Popover.Arrow` か `HoverCard.Arrow` を置いた面も、中身が高いと画面からはみ出す。理由は `Menu.Arrow` と同じ
- 画面より高い Dialog は、最初の操作できる要素が下にあると、下までスクロールした状態で開く（ブラウザの動作）。上から読ませる場合は、`Dialog.Title` に `tabIndex={0}` を付ける
- Slider: 右から左に書く向きで、WebKit だけ ← で値が減る（ブラウザの動作）
- PinInput、Slider、Editable、Carousel は、JS が無いと操作した結果が表示に反映されない

- DatePicker は、フォームをリセットしても値が戻らない。Zag.js に処理が無い
- ColorPicker の `FormatSelect` は、フォームをリセットすると、実際の書式と違う項目が表示されることがある（React 版だけ）
- サーバーで描いた日本語の DatePicker を開くと、WebKit の開発モードで hydration の警告が出る。日付の `aria-label` の曜日の前の空白が、Node と WebKit で違うため。操作には影響しない
- サーバーで `toaster.create` を呼ぶと、表示されないままメモリに残る。ブラウザだけで呼ぶ

### Hono 版

DatePicker のほかは、原因が Hono 5.0.3 にある。詳しくは [hono-feedback.md](hono-feedback.md)。

- PinInput を値で制御し、その部品が複数の要素を返していて、後ろに別の要素があると、1 文字入力するたびにフォーカスが外れる。signal で制御すれば起きない
- Tooltip と HoverCard の `open` を値で制御し、すぐ後ろに別の要素があると、開くときに Trigger のフォーカスが外れる。WebKit では、マウスを離しても閉じない。signal で制御すれば起きない
- `Context` の中のボタンは、押してから離すまでの間に中が再描画されると、クリックが届かない可能性がある。比較のシナリオの範囲では起きていない
- Radio、Switch と、`checked` に値を渡した Checkbox は、`onChange` で値を変えなくても、選択された見た目のままになる
- `hydrateRoot` はサーバーで描いた中身を作り直すので、読み込みの途中で入力した文字とフォーカスが消える
- DatePicker の入力欄に不正な文字を足して Enter を押すと、年が 9999 になることがある（React 版は入力した文字のまま）。原因は調べていない

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト、Windows のハイコントラスト表示
- Firefox と WebKit での日本語入力の変換、ファイルの実際のドラッグ、指でのスワイプ
- Hono 版: HonoX、`hono/jsx/dom` を `jsxImportSource` にした構成、`@zag-js/*` の 1.49.2 以外のバージョン、Cloudflare への実際のデプロイ（`wrangler dev` では動く）

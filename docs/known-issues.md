# 残っている問題

> この文書は、ソースをコピーする CLI（`hisui-ui`）の問題の一覧。npm のパッケージ（`@hisui-ui/react`・`@hisui-ui/hono`）については、[design-css への載せ替え](design-css-plan.md)と、[React 版](../packages/react/README.md)・[Hono 版](../packages/hono/README.md)の README にある。

直したら、その行を消す。

## 決める必要があるもの

- Chart の系列の色は、状態の色（success など）の流用。「成功」「エラー」と読まれるおそれがある。グラフ専用のトークンを作るか
- Button と IconButton は、`loading` か、`asChild` と `disabled` の組み合わせを Server Component から使うと、エラーになる。押下を止める関数をサーバー側で渡すため。0.4.0 でもこのまま出し、`"use client"` にするか、分けるかはあとで決める（0.2.0 の `loading` も同じ）
- tone の塗り（`--hs-color-*-solid`）と文字（`--hs-color-*-solid-fg`）のコントラスト比が、4.5 に届かないものがある。light は success 3.65、warning 3.20、info 4.02。dark は success 2.35、danger 3.42、warning 2.06、info 2.54。Button、Badge、Pagination などで使っている。色を変えるか、文字を濃い色にするか
- Input、Select、Toggle、Tag などの枠（`--hs-color-border`）は、背景とのコントラスト比が 1.16〜1.34 しかなく、見えにくい（WCAG 1.4.11 の基準は 3）。RadioGroup、Checkbox、TreeView の `NodeCheckbox`、Timeline の未着手の丸と線で使っている `--hs-color-border-strong` を、ほかの部品にも使うか
- Switch のオフのときの背景（`--hs-color-surface-sunken`）は、周りとのコントラスト比が 1.09〜1.36 しかなく、見えにくい。Switch には枠が無いので、背景の色を変えるか、枠を付けるか
- RadioGroup、Checkbox、Switch などの選択中の色は `--hs-color-fg` で、accent などを選べない。Pagination と同じ `tone` を足すか。足すなら、マークアップの契約にも書く

## 動作

- `noUncheckedIndexedAccess` を有効にしたプロジェクトでは、Popover、Tooltip、HoverCard（どれも `popup-behavior.ts`）と Slider が型エラーになる。React 版と Hono 版の両方
- Pagination は、ハイコントラスト表示では、現在のページとほかの番号が同じ見た目になる。背景色で区別しているため
- 開発中に React の StrictMode を使うと、Menu のサブメニューが開かない。本番のビルドでは開く。Ark UI の動きで、hisui の 0.3.0 での変更とは関係ない（推測。Ark UI だけの画面では確かめていない）
- `Menu.Arrow` を置いた Menu は、項目が多いと画面からはみ出す。スクロールさせると矢印が切り取られるため、高さの上限を付けていない
- `Popover.Arrow` か `HoverCard.Arrow` を置いた面も、中身が高いと画面からはみ出す。理由は `Menu.Arrow` と同じ
- 画面より高い Dialog は、最初の操作できる要素が下にあると、下までスクロールした状態で開く（ブラウザの動作）。上から読ませる場合は、`Dialog.Title` に `tabIndex={0}` を付ける
- ColorPicker は、hex の欄で色を確定したあと、色相のスライダーで矢印キー、Home、End を押すと、例外（`Unknown color channel: hue`）が出て値が動かない。画面は消えない。`@zag-js/color-picker` の 1.x が、入力された色を `format` に変換せずに保存するため。Zag.js の v2（[93337b6](https://github.com/chakra-ui/zag/commit/93337b6913dbaf20040a91b671e4074196bb6b46)、Ark UI 6.0.0-next.1）では起きない。独自の回避策は足さず、[1.x への移植](https://github.com/chakra-ui/zag/issues/2389)を待つ。利用側で `value` と `format` の両方を渡して制御すれば起きない
- Slider: 右から左に書く向きで、WebKit だけ ← で値が減る（ブラウザの動作）
- PinInput、Slider、Editable、Carousel は、JS が無いと操作した結果が表示に反映されない
- サーバーで描いた日本語の DatePicker を開くと、WebKit の開発モードで hydration の警告が出る。日付の `aria-label` の曜日の前の空白が、Node と WebKit で違うため。操作には影響しない

### Hono 版

どれも原因は Hono 5.0.3 にある。詳しくは [hono-feedback.md](hono-feedback.md)。

- PinInput を値で制御し、その部品が複数の要素を返していて、後ろに別の要素があると、1 文字入力するたびにフォーカスが外れる。signal で制御すれば起きない
- Tooltip と HoverCard の `open` を値で制御し、すぐ後ろに別の要素があると、開くときに Trigger のフォーカスが外れる。WebKit では、マウスを離しても閉じない。signal で制御すれば起きない
- `Context` の中のボタンは、押してから離すまでの間に中が再描画されると、クリックが届かない可能性がある。比較のシナリオの範囲では起きていない
- Radio、Switch と、`checked` に値を渡した Checkbox は、`onChange` で値を変えなくても、選択された見た目のままになる
- `hydrateRoot` はサーバーで描いた中身を作り直すので、読み込みの途中で入力した文字とフォーカスが消える

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト、Windows のハイコントラスト表示
- Firefox と WebKit での日本語入力の変換、ファイルの実際のドラッグ、指でのスワイプ
- Hono 版: HonoX、`hono/jsx/dom` を `jsxImportSource` にした構成、`@zag-js/*` の 1.49.2 以外のバージョン、Cloudflare への実際のデプロイ（`wrangler dev` では動く）

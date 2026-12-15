# 残っている問題

直したら、その行を消す。

## 決める必要があるもの

- Chart の系列の色は、状態の色（success など）の流用。「成功」「エラー」と読まれるおそれがある。グラフ専用のトークンを作るか

## 動作

- ColorPicker の hex の入力欄は、何も変えずにフォーカスを外しても `onValueChangeEnd` を呼ぶ
- 開発中に React の StrictMode を使うと、Menu のサブメニューが開かない。本番のビルドでは開く。Ark UI の動きで、hisui の 0.3.0 での変更とは関係ない（推測。Ark UI だけの画面では確かめていない）
- `Menu.Arrow` を置いた Menu は、項目が多いと画面からはみ出す。スクロールさせると矢印が切り取られるため、高さの上限を付けていない
- `Popover.Arrow` か `HoverCard.Arrow` を置いた面も、中身が高いと画面からはみ出す。理由は `Menu.Arrow` と同じ
- 画面より高い Dialog は、最初の操作できる要素が下にあると、下までスクロールした状態で開く（ブラウザの動作）。上から読ませる場合は、`Dialog.Title` に `tabIndex={0}` を付ける
- Slider: 右から左に書く向きで、WebKit だけ ← で値が減る（ブラウザの動作）
- PinInput、Slider、Editable、Carousel は、JS が無いと操作した結果が表示に反映されない

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト、Windows のハイコントラスト表示
- Firefox と WebKit での日本語入力の変換、ファイルの実際のドラッグ、指でのスワイプ
- Next のプロジェクトでの `hisui add`（`docs-next` を除く）

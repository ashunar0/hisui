# 残っている問題

直したら、その行を消す。

## 決める必要があるもの

- QrCode は、dark で明るいコードを暗い地に描く。白黒の反転に対応しない読み取り機では読めない。PNG は背景が透明で、暗い背景の上では読めない
- Toast で `type` を省略すると、Zag.js が `info` にするのでアイコンが付く。アイコンの無い Toast を用意するか
- Chart の系列の色は、状態の色（success など）の流用。「成功」「エラー」と読まれるおそれがある。グラフ専用のトークンを作るか

## 動作

- Field の中の TagsInput と ColorPicker: `Field.Label` と `aria-describedby` が、表示されない `HiddenInput` を指す。ラベルを押しても入力欄に移らない
- Field の中の Select: `aria-describedby` が `Trigger` に付かない。エラー文が読み上げられない見込み
- Select、DatePicker、ColorPicker の content に高さの上限が無い。画面が低いとはみ出す
- DatePicker の `Calendar` は、`numOfMonths={2}` を渡しても 1 か月分しか描かない。range の途中の日に色が付かない
- ColorPicker の hex の入力欄は、何も変えずにフォーカスを外しても `onValueChangeEnd` を呼ぶ
- Select の「Clearable」のデモは、`Trigger` の中に `ClearTrigger` を置いている。HTML として正しくない
- Drawer の中で Dialog を開いたまま、外側の Drawer だけを閉じると、ページを操作できなくなる。推測: Dialog の中の Dialog でも起きる
- `toaster.create` に、決まった 5 つ以外の `type` か `type: undefined` を渡すと、Zag.js が例外を投げる
- Slider: 右から左に書く向きで、WebKit だけ ← で値が減る（ブラウザの動作）
- PinInput、Slider、Editable、Carousel は、JS が無いと操作した結果が表示に反映されない

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト、Windows のハイコントラスト表示
- Firefox と WebKit での日本語入力の変換、ファイルの実際のドラッグ、指でのスワイプ
- Next のプロジェクトでの `hisui add`（`docs-next` を除く）

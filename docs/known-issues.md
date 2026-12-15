# 残っている問題

直したら、その行を消す。

## 決める必要があるもの

- Chart の系列の色は、状態の色（success など）の流用。「成功」「エラー」と読まれるおそれがある。グラフ専用のトークンを作るか

## 動作

- ColorPicker の hex の入力欄は、何も変えずにフォーカスを外しても `onValueChangeEnd` を呼ぶ
- Menu の content に高さの上限が無い。項目が多いときや画面が低いときに、はみ出す（コードを読んだ範囲）
- 中の Dialog を `open` で制御していて、外側と一緒に閉じたときに `open` を true のままにすると、次に Trigger を押しても開かない。`<form method="dialog">` で閉じたときも同じ（コードを読んだ範囲）
- Slider: 右から左に書く向きで、WebKit だけ ← で値が減る（ブラウザの動作）
- PinInput、Slider、Editable、Carousel は、JS が無いと操作した結果が表示に反映されない

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト、Windows のハイコントラスト表示
- Firefox と WebKit での日本語入力の変換、ファイルの実際のドラッグ、指でのスワイプ
- Next のプロジェクトでの `hisui add`（`docs-next` を除く）

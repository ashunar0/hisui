# TreeView、Splitter、DatePicker、ColorPicker の移行メモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。

## README に足す内容

属性の表と、対応ブラウザの表に足すものは無い。4 部品とも、`data-emphasis` などの見た目の指定を持たない。

トークンに `--hs-font-mono`（等幅の書体）を足した。ColorPicker の色の値に使う。

## components.md に反映する内容

- 「いまの状態」の部品数。Ark UI に CSS を当てた部品が 4 つ増えた
- **透明な枠は、ハイコントラスト表示では見える色で描かれる。** 余白の代わりに `border: 2px solid transparent` を使うときは、`@media (forced-colors: active)` で `border-color: Canvas` にする（例: `date-picker.css` の日付のマス）
- **Field の値を渡すとき、DatePicker には `useArkFieldProps` を使えない。** range で入力欄が 2 つになり、`ids.label` と `ids.input` が番号を受け取る関数のため。`date-picker.tsx` の `useFieldProps` で渡している
- ColorPicker の `ValueSwatch` と `Swatch` は、どちらも `data-part="swatch"` になる。`swatch-trigger` の直下にあるかどうかで見た目を分けた
- `operate.mjs` は、変更前と変更後の両方で画面が落ちても「違い 0 件」と表示する。ColorPicker の例外はこれで見落としかけた。「1 つ目の画面で操作できなかった手順」が出たら、部品の不具合も疑う
- `hisui init --help` はヘルプを出さず、`init` を始める

## Ark UI の不具合への対応

- ColorPicker（5.37.2 で発生。5.40.3 にも原因のコードが残っている）: hex の入力欄からフォーカスが外れると、`format` は `hsla` のまま、値だけが RGB になる。`ChannelSliderValueText` が hue を読めずに例外を投げ、React の画面全体が消える。`value` を渡さない使い方で確かめた。`value` と `format` の両方を渡せば起きない（コードを読んだ範囲）。表示する前に `format` にそろえて避けた。Ark UI の側で直ったら、`color-picker.tsx` の `ChannelContext` と一緒に消せる
- Splitter: 5.37.2 では、端までドラッグしたときなどに、`onResizeEnd` に届く大きさと画面の大きさが合わないことがある。5.40.3 では合う。hisui の側では何もしていない。`@ark-ui/react` を更新すれば直る

## 変更前からある問題（直していない）

- Field の中の ColorPicker: `Field.Label` をクリックしても、入力欄にフォーカスが移らない。エラー文は、表示されない `HiddenInput` にだけ結び付く
- ColorPicker の hex の入力欄は、何も変えずにフォーカスを外しても `onValueChangeEnd` を呼ぶ。hsla の色は丸められ、見本の選択中の印が外れることがある
- DatePicker と ColorPicker の content には高さの上限が無い。画面が低いとはみ出す
- DatePicker の `Calendar` は、`numOfMonths={2}` を渡しても 1 か月分しか描かない。range の期間の途中の日にも色が付かない

## 確かめていないこと

- 実機の Safari、読み上げソフト、タッチ操作
- ハイコントラスト表示は、Chromium の `forced-colors` の再現だけで見た
- 使い捨てのプロジェクトでの `hisui add` は Vite だけで、このブランチの CLI を使った。公開中の 0.2.0 では試していない

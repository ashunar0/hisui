# NumberInput、Slider、Editable、FileUpload、Carousel の移行メモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。

## README の属性の表に足す行

| 部品 | 属性 | 用意している値（太字が既定） |
|---|---|---|
| Slider | `data-orientation` | **horizontal** / vertical（高さは Control に指定する。既定は 10rem） |
| Carousel | `data-orientation` | **horizontal** / vertical（ItemGroup に高さを指定する） |

- 素の HTML 要素で作っている部品の一覧に、5 つとも足す。Ark UI には依存しない
- Field の値を受け取る部品の一覧に、Slider、Editable、FileUpload を足す（Slider は `required` を、FileUpload は `readOnly` を使わない）
- Carousel のスライドの間隔は、Root に `--hs-carousel-gap` で指定する

## README の「対応ブラウザ」の表に足す内容

バージョンは調べ直していない。移すときに確かめる。

| 機能 | 使っている部品 | 対応していない場合 |
|---|---|---|
| `scrollend` イベント | Carousel | 指やホイールで送ったときに、今の位置の印が変わらない。ボタンでは移れる |
| `inert` | Carousel | 見えていないスライドのリンクに Tab で移る |
| 縦向きの `<input type="range">`（`writing-mode`） | Slider の縦向き | 縦に動かせない |
| `:has()`（既存の行に足す） | NumberInput、Slider、Carousel | 無効のときに薄くならない。NumberInput のエラーの枠と、Carousel のフォーカスの輪が出ない |
| CSS Nesting（既存の行に足す） | NumberInput、Editable | 入力欄の枠の一部が付かない |

## components.md に反映する内容

- 「いまの状態」の部品数と、「部品の分け方」の表
- **フォームのリセットは `field-context/form-reset.ts` の `onFormReset` で受ける。** 値を tsx が持つ入力の部品では、ブラウザが入力欄を戻しても状態が残る。入力欄の id を渡し、最初の値に戻す
- **style で CSS の変数に数値を渡すときは、文字列にする。** Hono JSX は `--x: 1` を `--x: 1px` にする。React は付けない
- **部品が値を持つ `<input type="range">` では、標準の `change` をドラッグの終わりに使わない。** 途中で値を戻すと、WebKit が `change` を出さないことがある。`pointerup` を `document` で待つ
- **`<input type="range">` には `tabIndex={0}` を付ける。** 付けないと、WebKit では Tab で止まらず、押してもフォーカスが当たらない
- **日本語入力の Enter は、`isComposing` と `keyCode === 229` の両方で見る。** Safari は、変換を確定する Enter を `isComposing: false` で出す
- 入力欄を離れずにボタンを押させたいときは、ボタンの `mousedown` で `preventDefault` する。WebKit は押したボタンにフォーカスを移さないので、`relatedTarget` では見分けられない
- 長押しは、`button.click()` を繰り返す。描き直したあとの新しいハンドラが呼ばれるので、古い値から数えない

## 決めたことと理由

### NumberInput: `type="text"` と `inputmode="decimal"` にした

3 ブラウザ（Chromium 160 / Firefox 162 / WebKit 27.2）で `type="number"` を測った結果。

| 見たこと | `type="number"` | `type="text"` の今の実装 |
|---|---|---|
| フォーカス中のホイール | Chromium で値が変わる（5 → 4） | 変わらない |
| `1,234` を貼る | Firefox は空になる。ほかは 1234 | 1234 |
| `12abc` を貼る | Firefox は空になる。ほかは 12 | 受け付けず、元の値のまま |
| 全角の数字 | 3 つとも半角になる | 半角になる（変換中は書き換えない） |
| 読み上げの役割 | spinbutton | spinbutton（`role` と `aria-value*` を付ける） |
| min / max の外の値 | そのまま残る | blur か Enter で収める |

全角の数字は、どちらでも扱えるので決め手にならなかった。値を部品が持つので、JS はどちらでも要る。

- 上下のボタンは、Tab では止まらない（変更前と同じ）。`click` で動くので、読み上げソフトからも押せる
- 推測: iPhone の `inputmode="decimal"` のキーボードには「-」が無い。負の数を入れる欄では、`Input` に `inputMode="text"` を渡す

### Slider: つまみ 1 つにつき、透明な `<input type="range">` を 1 つ重ねた

- 見た目は `div` で描く。ブラウザごとの疑似要素でつまみと溝を描くと、塗った範囲と 2 つのつまみを作れないため
- 2 つのつまみは、隣との真ん中で `clip-path` を使って input を切る。どこを押しても、近いほうのつまみが動く
- 縦向き、右から左、目盛り、中央起点は残した。縦向きと右から左は、変更前は表示が崩れていたので直した
- 2 つのつまみには、`Thumb` に `aria-label` を付ける。付けないと、どちらも同じ名前で読まれる

### Editable

- 外に移ったら確定する（`submitMode` が `enter` と `none` のときは取り消す）。変更前と同じ
- Enter、Esc、ボタンで終えたら、EditTrigger に、無ければ Preview にフォーカスを戻す。外を押して終えたときは戻さない
- Preview は `role="button"` にし、Enter と Space でも編集を始められるようにした。`click` と `dblclick` では、キーボードで始められなかった

### FileUpload

- Dropzone は、キーボードでは止まらない。変更前は `role="button"` の中にボタンを置く形で、HTML と ARIA の決まりに合わなかった。**Trigger を置いていない画面では、キーボードで開けなくなる**（このリポジトリの中には無い）
- 選んだファイルは、いつも input に書き戻す。一覧と、フォームで送信されるものが同じになる
- 断ったファイルは、フォームで送信されない
- 一覧から削除したら、次（無ければ前）の削除ボタンに、それも無ければ Trigger にフォーカスを移す。ボタンは `asChild` で包むと `data-part` が変わるので、`data-action` で探す

### Carousel

- 端のページでは、「前へ」「次へ」を `disabled` ではなく `aria-disabled` にする。`disabled` にすると、押したボタンからフォーカスが外れる。押しても移らない
- 送りは scroll snap と `scroll-behavior: smooth`。動きを減らす設定では、瞬時に移る
- 自動再生は残した。スライドにマウスを重ねている間、中にフォーカスがある間、タブが隠れている間は進まない。利用者がページを移ると止まる。動きを減らす設定では、再生を押すまで始まらない
- 見えていないスライドは、`aria-hidden` ではなく `inert` にした。変更前は、見えていないスライドのリンクが読み上げから消えるのに Tab では移れる状態になりえた。代わりに、見えていないスライドはページ内検索で見つからない見込み（推測）

## 残っている問題

- Slider: 右から左のとき、WebKit だけ ← で値が減る（ブラウザの動き）
- Slider、Editable、Carousel は、JS が無いと描けるだけで、操作した結果が表示に反映されない
- Slider: Hono JSX では、つまみが 1 つのときの input の `style` が、サーバーでは空文字、ブラウザでは属性なしになる。表示は同じ
- NumberInput: Playwright の Firefox の `insertText` では、同じ値で `onValueChange` が 2 回呼ばれる。実機の日本語入力では確かめていない

## 確かめていないこと

- 実機の Safari、iPhone、Android、読み上げソフト
- 日本語入力の本物の変換は、Chromium だけ（DevTools のプロトコルで発生させた）。Firefox と WebKit は、同じ順番のイベントを発生させて見た
- 実際のファイルのドラッグ。`DragEvent` を発生させて見た。フォルダを落としたときは見ていない
- Carousel の指でのスワイプ。ホイールでのスクロールで代わりに見た
- ハイコントラスト表示は、Chromium の再現機能（`forcedColors`）で見ただけ。Windows の実機では見ていない

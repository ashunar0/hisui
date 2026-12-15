# Drawer、Tooltip、HoverCard のメモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。

## README

### CSS で見た目を持つ primitive

一覧に Drawer / Tooltip / HoverCard を足す。3 つとも素の HTML 要素で作っているので、「素の HTML 要素で作っている」の一覧にも足す。

### 用意している値

| 部品 | 属性 | 用意している値（太字が既定） |
|---|---|---|
| Drawer | `data-placement` | **right** / left / top / bottom（出てくる辺） |
| Tooltip / HoverCard | `data-placement` | Popover と同じ |

### 対応ブラウザ

「使っている部品」に足す。

| 機能 | 足す部品 |
|---|---|
| `<dialog>`、`command` / `commandfor`、`closedby`、`:has()` | Drawer |
| `popover`、anchor positioning | Tooltip、HoverCard |
| `@starting-style`、`overlay` | Drawer、Tooltip、HoverCard |

### 「Dialog の中の候補一覧と Toast」

- 1 文目の「Dialog や Popover の中では」に、Drawer と HoverCard を足す
- 候補一覧の例から Tooltip を外す。Tooltip は書いた場所に描くようになった

### 足す節

> #### Drawer
>
> Dialog と同じ `<dialog>` で作っている。出てくる辺は `placement` で指定する。`<p>` の中には置けない。中身をスクロールさせる場合は、Content の中の要素に `overflow` を付ける。Content に付けると、中で開いた候補一覧も切り取られる。
>
> #### Tooltip と HoverCard
>
> どちらも、書いた場所に `popover` 属性の付いた要素として描かれ、最前面に表示される。Tooltip の Content は `<span>` なので、`<p>` の中でも使える。中に置けるのは、文字と inline の要素だけ。HoverCard の Content は `<div>` なので、`<p>` の中には置けない。
>
> Content は Trigger の直後の要素になる。親に `space-x-*` や `:last-child` のスタイルがあると、Trigger の余白が変わることがある。その場合は `gap` を使うか、`<span>` などで囲む。
>
> Tooltip はタッチ操作では表示されない。操作に必要な情報は、画面に直接書く。

## `docs/components.md`

### 直すところ

- 「いまの状態」の部品の数、「部品の分け方」の移し終わった部品
- 「浮かせて出す部品」の「`manual` と `data-popup-anchor` の組み合わせは、部品としては作っていない」。Tooltip と HoverCard で使っている
- 同じ節の「Ark UI の Drawer の中で Popover を開くと、Esc で Drawer のほうが閉じる」。直ったので消す。3 ブラウザの通常と StrictMode で、Popover だけが閉じることを確かめた
- 同じ節の表に `hover-behavior.ts`（乗せる、離れる、時間を待つ動き。Tooltip と HoverCard で使う）と、`popup.tsx` の `useHoverPopup` と `hoverTriggerEvents` を足す
- 「無くす動作」の Drawer は、`snapPoints` も無くした

### 足す注意点

- **フォーカスで開くときは、タイマーの中で開く。** Popover は、閉じる途中でボタンにフォーカスを戻す。そこで Tooltip が `showPopover()` を呼ぶと例外になり、画面全体が消える。Tooltip と Popover を同じボタンに付けると起きる（`scenarios/tooltip.mjs` の「Popover のボタン」）
- **キーボードで操作しているかを `:focus-visible` で判断しない。** WebKit では、Popover や Dialog を押して閉じて、ボタンにフォーカスが戻ったときも真になる。`hover-behavior.ts` は、最後の操作を自分で見ている
- **`hover-behavior.ts` だけは、設定を `update` で渡す。** 待っている間に描き直されるので、イベントのときに渡した設定は古くなる。描き直すたびに、要素の開閉のあとで呼ぶ
- Esc で閉じるものは、Tooltip と HoverCard で違う。Tooltip は、外側の Dialog も一緒に閉じる。HoverCard は、カードだけを閉じる。どちらも変更前と同じ
- `dialog-behavior.ts` は、描く先を `data-part="layer"` だけで探す。`data-scope` の違う部品（Drawer）でも使うため

## ほかの部品に残っていること

- `select.tsx` と `combobox.tsx` のコメントに「Drawer の中で使うときは行き先を渡すこと」とあるが、渡さなくても押せるようになった。担当が違うので直していない
- Drawer の中で Dialog を開いたまま、外側の Drawer だけを閉じると、Dialog が見えないまま開いた状態で残り、ページを操作できない。変更前の Drawer でも同じ状態になった。推測: Dialog の中の Dialog でも起きる。直すなら `dialog-behavior.ts`
- HoverCard の中で Popover を開いて Esc を押したときの動きは確かめていない

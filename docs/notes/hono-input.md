# NumberInput、Slider、Editable、FileUpload の Hono 版のメモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。「Hono に伝える候補」だけは、あさひが使い終わるまで残す。

## README に足す内容

`hisui-hono.md` にある「React 版との違い」の表に足す行。

| 項目 | Hono 版 |
|---|---|
| NumberInput / Slider / Editable の `value`、Editable の `edit`、FileUpload の `acceptedFiles` | 値と signal のどちらも渡せる。signal を渡すと、入力やドラッグの間、利用側は再描画されない |
| `Context` に渡される値 | 変化する値は signal。NumberInput の `value` と `valueAsNumber`、Slider の `value`、Editable の `value` と `editing`、FileUpload の `acceptedFiles` と `rejectedFiles` と `dragging` |
| `Editable.Root` の `onBlur` | 中の入力欄からフォーカスが外れても呼ばれない。`onFocusOut` を使う |
| 入力欄の属性名 | `inputMode`、`maxLength`、`tabIndex` ではなく、`inputmode`、`maxlength`、`tabindex`。`Editable.Root` の `maxLength` は部品の props なので、React 版と同じ |

`hisui-hono.md` の表の「値を制御していて、変更を断ったとき」は、NumberInput、Slider、Editable、FileUpload には当てはまらない。React 版と同じく元の値に戻る。

## components.md に足す内容

「共通の関数」の表に足す行。

| 名前 | 使うとき |
|---|---|
| `syncInput(input, value)` | 入力欄の値を部品が持つとき。`onChange` の最後に呼ぶと、更新後に入力欄の中身を signal の値に合わせる |

「踏みやすい間違い」に足す行。

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `value={signal}` を渡せば、入力欄はいつも signal と同じ値になると思う | 値が変わったときしか書き込まれない。利用側が変更を断ると、入力した文字が残る | `onChange` の最後に `syncInput` を呼ぶ |
| range の `min` と `max` だけを変える | ブラウザが入力欄の値を範囲に収め、signal とずれる | 再描画のあとにも `syncInput` を呼ぶ（`slider.tsx`） |

値から決まる属性、`style`、文字は、`computed` を JSX に直接渡す。部品の本体で `.value` を読むと、値が変わるたびに再描画される。`style` に渡す signal は、オブジェクト全体を返す `computed` にする。

素の JS に「今の値」を渡す部品は、`config()` のような関数を context に入れ、ハンドラの中で呼ぶ（`number-input.tsx`、`editable.tsx`）。

## Slider をドラッグしたときの再描画の回数

つまみ 1 つ、目盛り 3 つ、`ValueText` と `DraggingIndicator` ありの Slider を、Chromium で 0 から 100 まで 1 ずつ動かした。回数は、値が 1 回変わるごとの、部品の関数が呼ばれた回数の合計。

| 実装 | 値を持つ場所 | 再描画 | DOM の変更 | JS の時間 |
|---|---|---|---|---|
| React 版 | 部品 | 11 | 11 | 19μs |
| React 版 | 利用側の `useState` | 13 | 11 | 21μs |
| React 版を `hono/jsx` に差し替え | 部品 | 12 | 14 | 38μs |
| React 版を `hono/jsx` に差し替え | 利用側の `useState` | 25 | 27 | 71μs |
| Hono 版 | 部品 | **0** | 8 | 17μs |
| Hono 版 | 利用側の signal をそのまま渡す | **0** | 8 | 28μs |
| Hono 版 | 利用側の signal を `.value` で渡す | 13 | 16 | 70μs |

- 再描画は 0 回になるが、**時間は React 版とほぼ同じ**。`hono/jsx` の hooks と比べると短い
- 時間は、5 人が同時に作業している Mac で測った中央値（9 回）で、ばらつきが大きい。例えば Hono 版の部品が値を持つ場合は 14〜34μs、signal を渡す場合は 20〜38μs。この 2 つの差に意味があるかは分からない
- `hono/jsx` の hooks で 25 回になるのは、部品の `useState` と利用側の `useState` の更新が、別々に再描画するため。React は 1 回にまとめる
- `.value` で渡すと、利用側から全部が再描画されたうえに、signal をつないだ属性も別に書き換わる。signal の利点は、利用側が signal のまま渡したときだけ得られる
- 再描画と DOM の変更の回数は、`slider.tsx` の各関数の先頭に回数を数える処理を足し、`MutationObserver` と合わせて数えた。時間は、`input` イベントを 2000 回発生させ、マイクロタスクが終わるまでを測った。レイアウトと描画は含まない

## Hono に伝える候補（Hono への投稿はしていない）

5.0.3 で動かして確かめた。`hisui-hono.md` にあるものは、当たった回数だけを書く。

**制御している入力欄が、変更を断っても元に戻らない**

```tsx
const value = signal("abc");
return <input value={value} onChange={() => {}} />; // 入力した文字が残る
```

React は、イベントのたびに入力欄を `value` に戻す。Hono は、前に渡した値と違うときしか DOM に書かないので、signal でも値でも戻らない。`hisui-hono.md` の radio と checkbox の件と同じ原因。`syncInput` を外すと、React 版と比べる操作のうち NumberInput で 2 件、Slider で 10 件、Editable で 2 件が違う結果になった。

range では、変更を断らなくてもずれる。

```tsx
<input type="range" max={max.value} value={value} /> // value は 80 のまま
// max を 100 → 50 → 100 と変えると、入力欄の値は 50 のままになる
```

**`style` に渡した signal が `undefined` を返すと、ブラウザ側で `style=""` が付く**

```tsx
<input style={computed(() => undefined)} /> // サーバー: 属性なし / ブラウザ: style=""
```

表示は変わらない。

**型が無いもの**: `onDragOver`、`onDragLeave`、`onDrop`、`autocorrect`。

**`hisui-hono.md` にある問題に当たった回数**（4 部品の合計）

| 問題 | 回数 | 場所 |
|---|---|---|
| effect が DOM の更新より先に動く | 4 | Slider 1、Editable 1、FileUpload 2。ほかに `syncInput` の中 |
| effect の中で props を読んでも、変化を追わない | 5 | フォームのリセット 4、`ItemPreviewImage` の `file` 1 |
| signal として使わないものを、1 回だけ作って持つ方法が無い | 6 | NumberInput 1、Slider 1、Editable 2、FileUpload 2 |
| 要素を受け取る `ref` の関数を固定する必要がある | 2 | Editable、FileUpload |
| `spellcheck={false}` と書けない | 1 | NumberInput |

## 決めたことと理由

- **`Context` には signal を渡す。** Dialog と Popover の Hono 版にそろえた。`.value` を読んだ `Context` だけが再描画される
- **signal で制御するデモは、`demo-signal.tsx` ではなく `samples-signal.tsx` に足した。** `demo-signal.tsx` は実験ブランチ用の `b/` と共用で、`b/` に無い部品を使うと `b` がビルドできなくなる
- **確認用の画面で `Context` を使う所は、`log.ts` の `current()` を通す。** React 版の値と Hono 版の signal のどちらも読める
- **`vite.config.mjs` で、Hono のときは `chart` の画面を空にする。** recharts が `hono/jsx` でビルドできず、ほかの画面も開けなかった。`worktree-hono-overlay` にも同じ修正がある
- 確認の操作に「断る」「範囲を変える」「JS でリセット」を足した。それまでの操作では、入力欄が signal とずれる場合を十分に確かめられなかった

## React 版との違い

- NumberInput: Firefox で `insertText` を使うと、React 版は同じ値で `onValueChange` を 2 回呼ぶ。Hono 版は最新の値と比べるので 1 回になる。`scenarios/number-input.mjs` は Firefox で 12 件が「違う」になるが、違いはこの重複だけ
- Slider: つまみが 1 つのとき、input に空の `style=""` が付く

## 確かめていないこと

- 実機の Safari、iPhone、Android、読み上げソフト
- 実際の変換は Chromium だけ（DevTools のプロトコルで発生させた）。Firefox と WebKit は、同じ順番のイベントで確かめた
- 実際にファイルを選択する画面とドラッグ。Hono の `onChange` は `change` ではなく `input` で動くので、実機の Safari でファイルを選んだときに `input` が発生するかを確かめる必要がある
- 再描画の回数と時間は、Chromium だけで測った
- HTML の属性の比較も Chromium だけ。画素の比較は 3 ブラウザ

# Accordion・Checkbox・PinInput などの Hono 版のメモ

Hono 版を作った部品: Accordion、Collapsible、Checkbox、Pagination、Toggle、ToggleGroup、Steps、Sidebar、Clipboard、PinInput、Table、avatar-image。avatar-image ができたので、Avatar も配れるようになった。

README と `docs/components.md` に移したら、その部分は消す。

## README に足す内容

「React 版との違い」の表に足す行:

| 項目 | Hono 版 |
|---|---|
| `Context` が渡す値 | 操作で変わるものは signal。Toggle の `pressed`、Accordion・ToggleGroup・Steps の `value`、Accordion の `ItemContext` の `expanded`、Clipboard の `copied`、PinInput の `value` と `complete`、Pagination の `page`・`pages`・`previousPage`・`nextPage`・`pageRange` |
| `useSidebar()` | `open` と `isAuto` は signal |
| `useTableSort()` | 値を返す。React 版と同じコードで使える |
| Checkbox の `checked` | 値を渡すと最初の状態、signal を渡すと制御になる。signal なら、`onChange` で変えなければ、押しても選択は変わらない |
| PinInput の `onSelect` | 文字を選択したときだけ届く（ブラウザの `select` イベント）。カーソルが動いただけでは届かない |

「値を制御していて、変更を断ったとき」の行は、次の内容に替える: 「Checkbox は、`checked` に signal を渡せば元に戻る。値を渡したときと、Radio・Switch は、画面上は選択された見た目のままになる」

PinInput のように入力中に値が変わる部品は、値ではなく signal で制御するよう勧める。値で制御すると入力のたびに利用側の部品が描き直され、下の「フォーカスが外れる」不具合に当たることがある。

## components.md に足す内容

「部品の分類」: Table を `manual` から `generate` に移した（`generate` 34、`manual` 36、`none` 1）。

- 生成する部品でも、hooks を使うファイルだけを `src/hono/ui/<name>/` に手で書ける。手本は `table/use-table-sort.ts`。生成した `table.tsx` と一緒に目録に入る
- React 版の `table.tsx` は、hooks が無くなったので `"use client"` も外れた

「踏みやすい間違い」に足す行:

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `onFocus` の中で文字を選択する | WebKit は `focus` のあとで選択範囲を戻すので、選択されない。React の `onFocus` は `focusin` なので問題ない | `onFocusIn` |
| `onSelect` でカーソルの移動を知る | 文字を選択したときしか呼ばれない。React は独自に補っている | `document` の `selectionchange` |
| `disabled` の signal を、`Slot` で利用側の部品に渡す | 渡された先が `disabled \|\| …` と計算すると、いつも無効になる | `.value` を読んで値を渡す（`steps.tsx` の `MoveTrigger`） |
| 値が変わらなければ、画面も変わらないと思う | ブラウザが先に変えた `open`、`checked`、`value` が残る | イベントのあと `queueMicrotask` で、signal の値に合わせる |
| effect を、描き直すたびに動かそうとして props を `computed` で読む | 値が同じなら動かない | 毎回新しいオブジェクトを返す `computed` にする（`checkbox.tsx` の `mixed`） |

Hono 版で画面を確認するときの違いは `playground/check/react/runtime.ts` にまとめた。`html-snapshot.mjs` は、部品の全属性と状態を比べる snapshot。

## 決めたこと

- `Context` の値は、Dialog と Popover に合わせて signal にした
- `useTableSort` は値を返す。呼んだ部品が表を描くので、signal にしても描き直す範囲が変わらず、React 版と同じコードで使えるほうがよい
- Checkbox は、signal のときだけ元に戻す。Hono 版では、値の `checked` を最初の状態としても使うので、値のときに戻すと、最初の状態だけを渡した Checkbox が押せなくなる
- Pagination の `Context` は、外れたフォーカスを自分で戻す（`useKeepFocus`）。番号の後ろに「次へ」を置く基本の使い方で、番号を押すたびにフォーカスが外れるため。下の不具合が直ったら消せる
- avatar-image には、React 版にある「ハイドレーションの前に失敗した画像の読み込み直し」を入れていない。5.0.3 の `hydrateRoot` は要素を作り直すので、`onError` が必ず呼ばれる。サーバーの DOM を引き継ぐようになったら（PR #5619）必要になる

## Hono に伝える候補（Hono への投稿はしていない）

### 複数の要素を返す部品を描き直すと、要素が入れ直されてフォーカスが外れる

今回いちばん影響が大きい。5.0.3 の Chromium で、次のコードで確かめた。

```tsx
function Items() {
  const [page, setPage] = useState(1); // signal でも同じ
  return (
    <>
      {[1, 2, 3].map((n) => (
        <button key={n} onClick={() => setPage(n)}>{page === n ? `[${n}]` : n}</button>
      ))}
    </>
  );
}
createRoot(root).render(<div><Items /><i>後ろ</i></div>);
// ボタンを押すと、3 つとも DOM に入れ直され、フォーカスが body に移る
// <i>後ろ</i> が無ければ、入れ直されず、フォーカスも残る
```

コードを読んだ範囲: `jsx/dom/render.js` の `applyNodeObject` は、後ろに要素があると、その要素の位置（`offsetByNextNode`）から数え始める。自分の要素はその手前にあるので、位置が合わず、順に `insertBefore` される。

- 当たったのは 2 回。Pagination の `Context` と、PinInput を値で制御した利用側の部品（1 文字入力するとフォーカスが外れる）
- 推測: `docs/components.md` にある、Menu で項目を選んだ直後のフォーカスの違いも同じ原因

### 既にある候補に当たった回数

| 候補 | 回数 | 部品 |
|---|---|---|
| 変更を断っても、ブラウザが変えた状態が残る | 3 | Collapsible と Accordion（`open`）、Checkbox、PinInput |
| effect の中で props を読んでも、変化を追わない | 2 | Checkbox、PinInput |
| `ref` の関数を固定する必要がある | 2 | Checkbox、PinInput |
| effect が DOM の更新より先に動く | 1 | Checkbox（`indeterminate`） |
| signal かどうかを調べる関数が無い | 1 | Checkbox |
| `spellcheck={false}` | 1 | PinInput |

## 残っている問題

- PinInput を値で制御し、その部品が複数の要素を返していて、後ろに別の要素があると、1 文字入力するたびにフォーカスが外れる（上の不具合）。部品の側では直していない。`scenarios/pin-input.mjs` の「制御のリセット」が「違う」になる
- `scenarios/checkbox.mjs` の「断る」は「違う」になる。値で渡したときは元に戻さないため
- `scenarios/sidebar.mjs` の「その他のボタン（Menu）」は、Hono 版の Menu ができるまで「違う」になる
- PinInput: 全桁が埋まった直後に日本語入力の変換を始めると、Hono 版は最後の 1 文字を置き換え、React 版は 5 文字目として足してから捨てる。変換しないときの動作は、どちらも置き換え

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト
- Firefox と WebKit での日本語入力の変換（Chromium では、変換中の入力を再現して比べた）

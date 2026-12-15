# Tabs、Drawer、Tooltip、HoverCard、Carousel の Hono 版のメモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。「Hono に伝える候補」だけは、あさひが使い終わるまで残す。

## README に足す内容

「React 版との違い」の表に足す行:

| 項目 | Hono 版 |
|---|---|
| Tabs の `value`、Carousel の `page` | 値と signal のどちらも渡せる |
| `Tabs.Context` の `value`、`Carousel.Context` の `page` と `playing`、`Tooltip.Context` などの `open` | signal。`.value` で読む。`pageCount` は値 |
| Tooltip の `closeDelay={0}` | すき間なく並んだ隣の Tooltip に移ると、`openDelay` の分だけ待つ。React 版はすぐに表示する。既定の 100 ミリ秒なら同じ動作 |

Tooltip と HoverCard の `open` を制御するときは、値ではなく signal を渡すよう勧める。理由は「残っている問題」の 1 つ目。

## components.md に足す内容

「共通の関数」の表の下にある「`useHoverPopup` は、`popup/popup.tsx` にまだ無い」を消し、次を足す。

- `popup/popup.tsx` の `useHoverPopup` と `hoverTriggerEvents` を、Tooltip と HoverCard で使う
- **子の要素を操作したあとに実行する処理は、親の effect に順番どおりに書く。** 親の effect は、子の effect より先に動く（React の `useLayoutEffect` とは逆）。例: `useHoverPopup` は、`behavior.sync` と `hover.update` を同じ `afterUpdate` の中で続けて呼ぶ
- **再描画のたびに実行したい effect は、props を入れたオブジェクトを返す `computed` を読む。** 再描画でも signal の変化でも、新しいオブジェクトになる
- **素の JS に「最新の設定を返す関数」を渡すときは、`computed` の `peek` を渡す。** React の `useRef` と `useLayoutEffect` で最新の値を持つ書き方が要らない。例: `carousel.tsx` の `config.peek`
- `scrollend` は、JSX の `onScrollEnd` で受け取れる。`addEventListener` は要らない

## 決めたことと理由

- signal で制御する例は、`demo-signal.tsx` ではなく `samples-signal.tsx` と `scenarios/samples.mjs` に足した。`demo-signal.tsx` は実験ブランチ用の `b` でも使い、`b` の `@/` は React 版を指すので、signal を渡せない。足したのは Tooltip と Carousel。Drawer は Dialog と、HoverCard は Tooltip と状態の持ち方が同じなので足していない
- Tooltip の `disabled` と、Carousel の `autoplay` や `slidesPerPage` などは、値だけを受け取る。変わったら再描画される
- `hono-jsx/` には何も足していない
- `playground/check` で `RUNTIME=hono` のとき、`pages/chart.tsx` を空にした。recharts が React 専用で、ビルドが失敗するため

## `hover.update` を signal で書いた記録

`hover-behavior.ts` の `update` には、再描画のたびに、要素を開閉したあとで最新の設定を渡す。React 版は、依存配列の無い `useLayoutEffect` 1 つで書ける。

```tsx
useLayoutEffect(() => hover.update({ id, open, setOpen, kind, openDelay, closeDelay, disabled }));
```

Hono 版はこうなった。

```tsx
const config = computed(() => ({ id, open: open.value, setOpen, kind, openDelay, closeDelay, disabled }));
effect(() => {
  const next = config.value;
  return afterUpdate(() => {
    behavior.sync(next.open, id);
    hover.update(next);
  });
});
```

難しかったのは次の 3 点。

1. **「再描画のたび」では足りない。** `open` が signal なら、開閉しても再描画されない。一方で `disabled` は値なので、`open` が変わらないまま再描画される。両方で動かす必要がある
2. **props を effect の中で直接読むと、`disabled` の変化に気づかない。** 下の例の A がその書き方。型エラーも警告も出ない。`hisui-hono.md` にある「effect の中で props を読んでも、変化を追わない」と同じ問題で、今回は Tooltip の設定と Carousel の `delay` で 2 回当たった
3. **子の要素の開閉を待てない。** 親の effect が先に動くので、`Content` の effect に開閉を任せると `update` のほうが先になる。そこで、親の側でも `sync` を呼んだ。同じ値で 2 回呼んでも何も起きないので、書けた方法

3 は、`sync` を外した版も 3 ブラウザで試した。HoverCard の操作 144 件（Select を使う 12 件は途中まで）では、違いが出なかった。今の `hover-behavior.ts` では順番が逆でも問題が見つかっていないが、取り決めに合わせて残した。

書きやすかった点もある。`setOpen` が常に最新の値を見るので、待っている間に再描画されても、古い `open` を使う心配が無い。Carousel では、ページが変わっても属性と文字だけが変わり、React 版で要った「最新の値を入れておく ref」が無くなった。

## Hono に伝える候補（Hono への投稿はしていない）

5.0.3 で動かして確かめた。`hisui-hono.md` にあるものは省いた。

### 不具合と思われるもの

**`hono/jsx/signal` だけを使うアプリで、`<button>` の中身が空になる**

```tsx
import { createRoot } from "hono/jsx/dom/client";
createRoot(document.getElementById("root")!).render(<button>x</button>);
// 結果: <button></button>
```

`jsxImportSource` は `hono/jsx`。Vite と esbuild の両方で、Chromium で確かめた。`<form>` でも同じ。`<p>` などは正しく描かれる。例外も警告も出ない。

`hono/jsx/signal` を import しても空のまま。`hono/jsx` か `hono/jsx/dom` をどこかで import すると直る。推測: ブラウザ用の `button` の処理が登録されず、サーバー用の処理が使われている。

hisui の Button と Tabs は `hono/jsx` を import しているので、単独で使っても正しく描かれた。hisui を使わない小さな例を書くときに当たる。

### signal の仕様で書きにくかった所

**親の effect が、子の effect より先に動く**

```tsx
function Child({ open }) {
  effect(() => console.log("child", open.value));
  return <i>c</i>;
}
function Parent() {
  const open = signal(false);
  effect(() => console.log("parent", open.value));
  return <button onClick={() => (open.value = !open.value)}><Child open={open} /></button>;
}
// 最初も、クリックしたときも: parent → child。effect の中の queueMicrotask も同じ順番
```

React の effect は子が先なので、親から「子の DOM の操作が終わったあと」の処理を書ける。signal では書く場所が無い。DOM の更新後に動く effect を足すなら、子から先に動くと、この書き換えが要らなくなる。

**再描画と signal の変化の両方で動く effect は、`computed` でオブジェクトを作る必要がある**

```tsx
function Tip({ open, disabled }) { // open は signal、disabled は値
  effect(() => console.log("A", open.value, disabled));
  const config = computed(() => ({ open: open.value, disabled }));
  effect(() => console.log("B", config.value));
  return <i>t</i>;
}
// open を変える:     A と B が動く
// disabled を変える: B だけが動く
```

B は、毎回新しいオブジェクトになることを利用している。意図がコードから読み取りにくいので、コメントが要る。

**1 回の操作で続けて届くイベントの間に、状態の反映が終わる**

隣り合う要素へマウスを動かすと、ブラウザは `pointerleave` と `pointerenter` を続けて出す。Hono は素のイベントを使うので、間で microtask が動き、`pointerenter` の時点で前の Tooltip が閉じている。React は 1 つの `pointerout` から両方のハンドラを続けて呼ぶので、まだ開いている。3 ブラウザで、両方のイベントの時点の状態を記録して確かめた。

`closeDelay={0}` の Tooltip で、React 版と違う動作になる原因。Hono の不具合ではなく、React から移すときに当たる違い。

### 既にある候補に当たったもの

「複数の要素を返す部品を再描画すると、要素が入れ直される」（`hono-basic.md`）に、Tooltip と HoverCard で当たった。`Root` が Trigger と Content の 2 つの要素を返すので、`open` を値で制御すると当たりやすい。

## 残っている問題

- **Tooltip と HoverCard の `open` を値で制御し、その部品のすぐ後ろに別の要素があると、React 版と違う動作になる。** 開くときに Trigger が入れ直され、3 ブラウザでフォーカスが外れる。WebKit では、マウスを離しても閉じない。原因は上の Hono の不具合で、部品の側では直していない。signal で制御するか、制御しなければ起きない。同じ置き方の Popover、Drawer、Dialog、Tabs、Carousel は React 版と同じだった

- 共有の JS の問題。**利用側が閉じるのを断っているときに、Esc を 2 回続けて押すと、Drawer だけが閉じて `open` は `true` のまま残る。** React 版でも同じ。3 ブラウザの Hono 版と、Chromium の React 版で確かめた。推測: 間にほかの操作が無いと、ブラウザは 2 回目の Esc を止めさせない。`dialog-behavior.ts` は Dialog と共有なので、Dialog でも起きる見込み
- `operate.mjs` では、この問題が見つからない。手順の間に `page.evaluate` を呼ぶと起きなくなるため（Chromium で確かめた）

## 確かめたこと

React 版と Hono 版に同じ操作をして、Chromium / Firefox / WebKit で比べた。StrictMode の指定は、Hono では何もしない。

| 部品 | 件数 | 違い |
|---|---|---|
| Tabs | 66 | 0 |
| Drawer | 114 | 18。すべて、まだ無い Select、Combobox、Toast を中に置く画面 |
| Tooltip | 150 | 4〜5。すべて「ほかの Tooltip へ移る」。上の `closeDelay={0}` の違い |
| HoverCard | 156 | 9。すべて、まだ無い Select を中に置く画面 |
| Carousel | 96 | 1。WebKit の自動再生。スライドが動いている途中を記録したもので、繰り返すと 0 件のときもある。ページの番号と `onPageChange` の回数は同じ |
| signal で制御（`samples.mjs`） | 30 | 0 |
| signal で制御（`signal.mjs`） | 30 | 0 |

Firefox の HoverCard では、カードの中のボタンを押す手順が、React 版でも失敗することがある。「マウス カードの中にフォーカスを置いて閉じる」は、3 つのビルドで 4 回ずつ繰り返してすべて成功し、動作も同じだった。

- Hono 版だけで全部の操作をして、`pageerror` と `console.error` が 0 件
- Carousel の動きを減らす設定: 最初から有効、途中で切り替え、有効なまま再生ボタンを押す、の 3 つで React 版と同じ
- サーバーで描いた HTML: Tabs、Tooltip、Carousel の主な 18 要素で、id と名前を除く属性が React 版と同じ

## 確かめていないこと

- 実機の Safari、読み上げソフト、指でのスワイプ
- 使い捨てのプロジェクトでの `hisui add`。`playground/check` は、目録のとおりに並べたファイルでビルドしている
- Drawer と HoverCard の中の Select、Combobox、Toast。Hono 版ができたら `scenarios/drawer.mjs` と `scenarios/hover-card.mjs` を流し直す

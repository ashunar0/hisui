# Hono の JSX と signal で困ったこと

hisui の Hono 版を作って見つけた、`hono/jsx` と `hono/jsx/signal` の問題のまとめ。Hono への投稿はしていない。

- 環境: hono 5.0.3、`jsxImportSource` は `hono/jsx`、Playwright の Chromium 160・Firefox 162・WebKit 27.2（実機の Safari ではない）、macOS
- 「不具合」のコードは、3 ブラウザでもう一度動かして確かめた。「推測」と書いたものは確かめていない
- React と比べたものは、React 19.2.7 で同じコードを動かした結果

## 一覧（伝える価値の高い順）

「部品」は、その問題で困った hisui の部品の数。共通の処理（`usePart` など）で避けているものは、それを使う部品をすべて数えた。「回数」は、作っている間に当たった数か、避けるためのコードがある場所の数。

| # | 内容 | 種類 | 部品 | 回数 |
|---|---|---|---|---|
| 1 | [複数の要素を返す部品を再描画すると、要素が入れ直されてフォーカスが外れる](#1-複数の要素を返す部品を再描画すると要素が入れ直される) | 不具合 | 9 | 9 |
| 2 | [effect が DOM の更新より先に動く](#2-effect-が-dom-の更新より先に動く) | 仕様 | 20 | 15 |
| 3 | [`<select>` に `value` があると、再描画のたびに選択が戻る](#3-select-に-value-があると再描画のたびに選択が戻る) | 不具合 | 2 | 2 |
| 4 | [制御している入力欄が、変更を断っても元に戻らない](#4-制御している入力欄が変更を断っても元に戻らない) | 不具合 | 7 | 7 |
| 5 | [`draggable` と `aria-*` に真偽値を渡すと、ブラウザ側だけ違う属性になる](#5-真偽値の属性がサーバー側とブラウザ側で違う) | 不具合 | 18 | 24 |
| 6 | [effect の中で props を読んでも、変化を追わない](#6-effect-の中で-props-を読んでも変化を追わない) | 仕様 | 9 | 11 |
| 7 | [signal を条件に書くと、常に真になる。型エラーも出ない](#7-signal-を条件に書くと常に真になる) | 型 | 20 | 設計を変えた |
| 8 | [`style` の一部が変わると、外から書いた `style` も消える](#8-style-の一部が変わると外から書いた-style-も消える) | 不具合 | 10 | 1 |
| 9 | [`hono/jsx` を import しないと、`<button>` の中身が空になる](#9-honojsx-を-import-しないとbutton-の中身が空になる) | 不具合 | 0 | 小さな例で 3 |
| 10 | [`ref` に signal を渡しても、要素が入らない](#10-ref-に-signal-を渡しても要素が入らない) | 仕様 | 20 | 9 |
| 11 | [属性をまとめて signal で渡す方法が無い](#11-属性をまとめて-signal-で渡す方法が無い) | 仕様 | 10 | 1 |
| 12 | [1 回だけ作って持つ方法と、関数を固定する方法が無い](#12-1-回だけ作って持つ方法が無い) | 仕様 | 24 | 21 |
| 13 | [サーバーの `useId` が、リクエストをまたいだ連番になる](#13-サーバーの-useid-がリクエストをまたいだ連番になる) | 不具合 | 0 | 1 |
| 14 | [要素の属性の型が、どんな名前も受け付ける](#14-要素の属性の型) | 型 | 全部 | 1 |
| 15 | [親の effect が、子の effect より先に動く](#15-親の-effect-が子の-effect-より先に動く) | 仕様 | 2 | 1 |
| 16 | [signal の中のオブジェクトを、読んだ項目だけ追う方法が無い](#16-signal-の中のオブジェクトを読んだ項目だけ追う方法が無い) | 仕様 | 10 | 1 |
| 17 | [`isSignal` が公開されていない](#17-issignal-が公開されていない) | 仕様 | 全部 | 1 |
| 18 | [そのほかの小さな問題](#18-そのほかの小さな問題) | 不具合 | ― | ― |

1〜4 は、使う人の画面で実際に困ることが起きる。1 と 3 は、例外も警告も出ない。

## 実験ブランチの 4 つの機能で解決するか

`experiment/jsx-signal-additive`（7c3b89a2）をビルドし、この文書の例を全部動かした。

| 困りごと | DOM の更新後に動く effect | `ref={signal}` | `{() => ...}` | `For` |
|---|---|---|---|---|
| 1 要素が入れ直される | ― | ― | △ 変わる部分だけを `{() => ...}` で包めば、部品が再描画されないので起きない。`{() => ...}` 自身が複数の要素を返すと起きる | ✕ 項目を 1 つ足すと、既にある項目のフォーカスが外れる |
| 2 effect が DOM の更新より先 | ○ | ― | ― | ― |
| 10 `ref` に signal | ○ 併用すると、最初の effect で要素が読める | ○ | ― | ― |
| 12 関数を固定する | ― | △ 要素を受け取るだけの `ref` では要らなくなる | ― | ― |
| 15 親の effect が先 | ✕ 順番は変わらない | ― | ― | ― |
| 16 読んだ項目だけ追う | ― | ― | △ 再描画の範囲は狭くなるが、関係の無い項目が変わっても動く | ― |

ほかの困りごと（3〜9、11、13、18）は、どれも結果が変わらなかった。14 と 17 は、型と公開する関数の話なので、対象にしていない。

読み取れること:

- **`For` と `{() => ...}` は、1 を直さないと使いにくい。** 一覧に項目を足しただけで、入力中のフォーカスが外れる。4 つの機能より先に 1 を直す価値がある
- effect の変更は、hisui でいちばん多く消せる。`afterUpdate` の呼び出しが要らなくなる

## 不具合

### 1. 複数の要素を返す部品を再描画すると、要素が入れ直される

```tsx
import { useState } from "hono/jsx";
import { createRoot } from "hono/jsx/dom/client";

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
```

- 今の動き: ボタンを押すと、3 つとも DOM に入れ直され、フォーカスが `body` に移る。`<i>後ろ</i>` を消すと起きない。返す要素が 1 つの部品でも起きない
- 期待する動き: 要素の並びが変わらなければ、DOM を動かさない
- 原因: `jsx/dom/render.js` の `applyNodeObject` は、後ろに兄弟の要素があると、その要素の位置から数え始める（`offset = offsetByNextNode`）。自分の要素はその手前にあるので位置が合わず、順に `insertBefore` される
- hisui での避け方: `useKeepFocus` で、再描画のあとにフォーカスを戻す。`useFields` と `useValues` で、再描画の回数を減らす
- 避けられないもの: マウスのボタンを押してから離すまでの間に再描画されると、クリックが届かない。Tooltip と HoverCard の `open` を値で制御したときと、PinInput を値で制御したときは、今もフォーカスが外れる
- 直ると消せるコード: `useKeepFocus`、`docs/known-issues.md` の 2 件

### 3. `<select>` に `value` があると、再描画のたびに選択が戻る

```tsx
function App() {
  const [count, setCount] = useState(0);
  return (
    <div data-count={count}>
      <select value={undefined}><option>a</option><option>b</option><option>c</option></select>
      <button onClick={() => setCount(count + 1)}>再描画</button>
    </div>
  );
}
```

| 書き方 | 利用者が c を選び、親を再描画したあと | React |
|---|---|---|
| `value` を書かない | c | c |
| `value={undefined}` | **a** | c |
| `value={undefined}` で `multiple` | **選択なし** | c |
| `value="a"` | a | a |
| 参考: `<input value="a">` に c と入力 | c | a |

- 期待する動き: `undefined` は、`value` を書かないのと同じにする。`value="a"` は、`<input>` と動きをそろえる
- 原因: `applySelectValue` が `"value" in props` で判定し、再描画のたびに選択を書く。`<input>` は、値が変わったときだけ書く
- 困ったこと: 値を受け渡すだけの部品は、`value={props.value}` と書くので、渡さなくてもキーができる。hisui の Select と ColorPicker では、利用者が選んだものと違う値がフォームで送信されていた
- hisui での避け方: `<select>` には `value` を渡さず、`<option>` の `selected` で最初の選択を表す（`zag/part.tsx` の `usePart`）
- 直ると消せるコード: `usePart` の 1 行と、`HiddenSelect` の `value` を外す処理

### 4. 制御している入力欄が、変更を断っても元に戻らない

```tsx
const value = signal("abc");
<input value={value} onChange={() => {}} />;                    // d を入力すると "abcd" のまま
<input type="checkbox" checked={false} onChange={() => {}} />;  // 押すとチェックが付いたまま
```

- 今の動き: signal でも値でも、入力した状態が残る。React は、どちらも元に戻す
- 期待する動き: イベントの処理が終わったときに、渡した値と入力欄が違えば書き直す
- 原因: 前に渡した値と違うときだけ DOM に書く。利用者の操作で DOM が変わったことは見ていない
- 変更を断らなくてもずれる例: `<input type="range" max={max} value={80} />` で `max` を 100 → 50 → 100 と変えると、入力欄の値は 50 のままになる。React は 80 に戻る
- hisui での避け方: `syncInput` で、イベントのたびに書き直す。これを外すと、React 版との比較で NumberInput が 2 件、Slider が 10 件、Editable が 2 件違う結果になった。Checkbox と Collapsible には、別の処理がある
- 直ると消せるコード: `syncInput` と、Checkbox、Collapsible、PinInput の戻す処理

### 5. 真偽値の属性が、サーバー側とブラウザ側で違う

| コード | サーバー | ブラウザ | 困ること |
|---|---|---|---|
| `draggable={true}` | `draggable="true"` | `draggable=""` | **ドラッグできない**（`element.draggable` が `false`） |
| `aria-expanded={true}` | `"true"` | `""` | 読み上げソフトに伝わらない（`""` は `true` ではない） |
| `aria-expanded={false}` | `"false"` | 属性なし | 「閉じている」ことが伝わらない |
| `spellcheck={false}` | `"false"` | 属性なし | Chromium と WebKit で、スペルチェックが有効になる（Firefox は、1 行の入力欄では元から無効） |
| `readOnly={false}` | `readOnly="false"` | 属性なし | サーバー側だけ読み取り専用になる。`autoFocus`、`noValidate` も同じ |

- signal で渡しても同じ
- 期待する動き: `aria-*`、`draggable`、`spellcheck` は `"true"` / `"false"` を書く。大文字を含む名前の真偽値の属性は、サーバー側でも `false` なら出さない
- hisui での避け方: `open ? "true" : "false"` と文字列にして渡す。`spellcheck` は型が `boolean` なので、`{...({ spellcheck: "false" } as object)}` と書いている
- 直ると消せるコード: 文字列にする処理 24 か所と、`as object` 3 か所

### 8. `style` の一部が変わると、外から書いた `style` も消える

```tsx
const color = signal("red");
<div id="a" style={computed(() => ({ color: color.value }))} />;

document.getElementById("a").style.setProperty("--x", "10px"); // 描画のあとに、ほかのライブラリが書く
color.value = "blue"; // --x も消える
```

- 今の動き: `style.cssText = ""` で全部を消してから書き直す。値で渡しても同じ
- 期待する動き: 前の `style` と比べて、変わった項目だけを書く。React はこの動き
- 困ったこと: Zag や Floating UI は、位置を要素の `style` に直接書く。開いたメニューの位置が消える
- hisui での避け方: `usePart` が `style` を Hono に渡さず、自分で 1 項目ずつ書く

### 9. `hono/jsx` を import しないと、`<button>` の中身が空になる

```tsx
import { createRoot } from "hono/jsx/dom/client";
import { signal } from "hono/jsx/signal";

createRoot(root).render(<div><button>x</button><form>y</form><p>z</p></div>);
// <div><button></button><form></form><p>z</p></div>
```

- 今の動き: `<button>` と `<form>` の中身が出ない。例外も警告も出ない
- どこかで `hono/jsx` か `hono/jsx/dom` を import すると直る。推測: ブラウザ用の `button` の処理が登録されず、サーバー用の処理が使われる
- signal だけを使う小さなアプリで起きるので、**signal を試し始めた人が最初に当たりやすい**。この文書の例を作る間にも当たった

### 13. サーバーの `useId` が、リクエストをまたいだ連番になる

```tsx
const App = () => <p id={useId()} />;
renderToString(<App />); // <p id=":r0:">
renderToString(<App />); // <p id=":r1:">
```

- 今の動き: 番号をプロセス全体で数える。同じページでも、HTML がリクエストごとに変わる。`wrangler dev` でも確かめた
- 期待する動き: `renderToString` ごとに 0 から数える
- 困ること: HTML のハッシュで ETag を作ると、毎回変わる。サーバーの DOM を引き継ぐ hydrate（PR #5619）では、ブラウザ側の id と合わなくなる（推測）
- hisui では避けていない。今の `hydrateRoot` は描き直すので、困る部品は無い

### 18. そのほかの小さな問題

| コード | 今の動き | 困ること |
|---|---|---|
| `hydrateRoot(root, <App />)` | サーバーで描いた DOM を使わず、作り直す | 入力中の文字とフォーカスが消える。PR #5619 が扱っている |
| `<i style={computed(() => undefined)} />` | サーバーは属性なし、ブラウザは `style=""` | 見た目は変わらない。HTML の比較で差になる |
| `ErrorBoundary` の中で、部品 A の隣の部品 B が例外を投げる | 画面は fallback に変わるが、A の effect の後片付けが、`unmount` しても呼ばれない | イベントリスナーが残る |
| 子と親の `useState` を 1 回の操作で両方変える | 子が 2 回再描画される（React は 1 回） | 「計測」の Slider の 25 回の原因 |

## 仕様の提案

### 2. effect が DOM の更新より先に動く

```tsx
function Example() {
  const open = signal(false);
  effect(() => {
    console.log(open.value, document.getElementById("e")?.textContent);
  });
  return <p id="e" onClick={() => (open.value = !open.value)}>{open.value ? "開" : "閉"}</p>;
}
// 最初:     false undefined（要素がまだ無い）
// クリック: true "閉"（更新前の DOM）
```

- 期待する動き: 部品の中の effect は、DOM の更新が終わってから動く。実験ブランチでは `false "閉"`、`true "開"` になる
- 困ったこと: `showModal()`、フォーカスの移動、位置の計算、入力欄への書き込みのすべてで、更新を待つ必要がある
- hisui での避け方: `queueMicrotask` で待ち、後片付けで取り消す `afterUpdate`。待つ処理の中で読んだ signal は追われないので、先に変数へ入れる決まりも要る
- 直ると消せるコード: `afterUpdate` と、その呼び出し 15 か所

### 6. effect の中で props を読んでも、変化を追わない

```tsx
function Child({ value }: { value: number }) {
  effect(() => console.log("props", value)); // 最初の 1 回だけ
  const current = computed(() => value);
  effect(() => console.log("computed", current.value)); // 変わるたびに動く
  return <i>{value}</i>;
}
```

- `effect` のコメントには書いてあるが、エラーにも警告にもならない。signal と値の両方を受け取る部品で、片方だけ追う間違いが起きる

  ```tsx
  effect(() => update(open.value, disabled)); // open の変化では動く。disabled の変化では動かない
  ```

- 期待する動き: `computed` は新しい関数を受け取って計算し直すのに、`effect` はそうならない。同じ動きにそろえるか、開発中に警告を出す
- hisui での避け方: effect が読む値を `computed` でオブジェクトにまとめる。毎回新しいオブジェクトになることを利用しているので、コードだけでは意図が分からない

### 10. `ref` に signal を渡しても、要素が入らない

```tsx
const element = signal<HTMLElement | null>(null);
return <b ref={element}>{computed(() => (element.value ? "ある" : "ない"))}</b>; // 「ない」のまま
```

- 例外も警告も出ない。`ref={(node) => (element.value = node)}` と書く必要がある。この関数をその場で書くと、再描画のたびに `null` と要素が入り直す
- 期待する動き: 実験ブランチの `ref={signal}`

### 11. 属性をまとめて signal で渡す方法が無い

```tsx
const props = computed(() => api.value.getItemProps({ item }));
<div {...props.value} />; // 部品ごと再描画される
<div {...props} />;       // value、peek、subscribe という名前の属性が付く
```

- 困ったこと: Zag のように、状態から属性のオブジェクトを作るライブラリをつなぐと、属性の名前ごとに `computed` を作るか、`ref` で要素を受け取って自分で書くことになる。属性ごとの `computed` は、200 項目の一覧で signal が約 5000 個になり、遅い（「計測」）
- hisui での避け方: `usePart` が、要素ごとに 1 つの `computed` を `subscribe` し、変わった属性だけを自分で DOM に書く。約 170 行あり、Hono の `applyProps` と同じ処理を持っている
- 期待する動き: 変わった属性だけを書く `<div {...signal(...)}>` にあたるもの

### 12. 1 回だけ作って持つ方法が無い

```tsx
const behavior = signal(createBehavior()).peek(); // 再描画のたびに createBehavior() が呼ばれる
const setRef = signal((node) => { /* ... */ }).peek(); // signal として使わないのに signal に入れる
```

- 困ったこと: React の `useState(() => create())` と `useCallback` にあたるものが signal に無い。`ref` の関数をその場で書くと、再描画のたびに後片付けが動き、開いているものが閉じる
- hisui での避け方: `useOnce`（signal に入れ物を入れる 2 行）と、`useElementRef`
- 期待する動き: 関数を渡すと 1 回だけ呼ぶもの。または、`useRef` や `useMemo` を signal と一緒に使ってよいとドキュメントに書く

### 15. 親の effect が、子の effect より先に動く

最初も、signal が変わったときも、親 → 子の順に動く。React は子 → 親なので、親から「子の DOM の操作が終わったあと」の処理を書ける。signal では書く場所が無い。

hisui では、Tooltip と HoverCard の親が、子の開閉の処理も自分で呼んでいる。2 の変更を入れるときに、順番も子からにすると、この処理が要らなくなる。

### 16. signal の中のオブジェクトを、読んだ項目だけ追う方法が無い

```tsx
const state = signal({ open: false, highlighted: "a" });

function Label() {
  return <p>{state.value.open ? "開" : "閉"}</p>; // highlighted だけが変わっても再描画される
}
```

項目ごとに `computed` を作れば避けられる。ただし、状態を 1 つのオブジェクトで返すライブラリを children に渡す部品では、利用側がどの項目を読むか分からないので、全項目の `computed` を先に作ることになる（`useFields`）。

### 17. `isSignal` が公開されていない

値と signal の両方を受け取る props のために、`"peek" in value` で見分けている（`hono-jsx/signal.ts`）。公開されていれば置き換えられる。

## 型

型は TypeScript 6.0.3 で確かめた。

### 7. signal を条件に書くと、常に真になる

```tsx
<Popover.Context>
  {({ open }) => <p>{open ? "開" : "閉"}</p>} {/* open が signal だと、いつも「開」 */}
</Popover.Context>
```

- signal はオブジェクトなので、`open ? … : …`、`open && …`、`!open` が、型エラーにならないまま間違った結果になる。`{open}` と書けば値が表示されるので、条件でも使えると思いやすい
- hisui での避け方: `Context` の children と `useSidebar()` では、signal を渡すのをやめた。値に見えるオブジェクトを渡し、読んだときに signal を読む（`useValues`）
- 期待する動き: 型では防ぎにくい。lint のルールか、ドキュメントの最初の例の近くでの注意があるとよい

### 14. 要素の属性の型

```tsx
<button onClik={() => {}} disabledd />; // エラーにならない

type Props = Omit<JSX.IntrinsicElements["button"], "type">;
const props: Props = { disabled: "これも通る", onClick: 1 }; // Omit に渡すと、ほかの属性の型も any になる
```

- 原因: `AnyAttributes` の `[attributeName: string]: any`
- 期待する動き: 名前の決まった属性だけの型を、別に公開する
- hisui での避け方: `Known` で、名前の決まった属性だけを取り出す。足りない型を自分で書く（`hono-jsx/types.ts` の約 90 行）

ほかに足りないもの:

- `hono/jsx` の `JSX.IntrinsicElements` は、属性に signal を渡せない型になっている。`JSX.Element` も無い。JSX の型検査に使われる `hono/jsx/jsx-runtime` の `JSX` には、どちらもある
- イベントの型が `Event` なので、`event.currentTarget.value` が型エラーになる。`event.currentTarget as HTMLInputElement` が 30 か所ほどある
- 型が無いイベント: `onToggle`、`onCancel`、`onClose`、`onLoad`、`onError`、`onDragOver`、`onDragLeave`、`onDrop`。引数の型を書かないと、`noImplicitAny` のエラーになる
- `spellcheck` に文字列を渡せない。`autocorrect` と、svg の要素の型が無い

## 計測

どちらも Chromium、本番用のビルド。イベントを発生させてから DOM の変更が終わるまでを測り、レイアウトと描画は含まない。ほかの作業をしている Mac で測ったので、ばらつきが大きい。

### Slider をドラッグしたとき

つまみ 1 つ、目盛り 3 つ、値の表示 2 つの Slider を、0 から 100 まで 1 ずつ動かした。値が 1 回変わるごとの回数と時間。時間は、`input` イベントを 2000 回発生させたときの、9 回の中央値。

| 実装 | 値を持つ場所 | 部品の再描画 | DOM の変更 | 時間 |
|---|---|---|---|---|
| React 版 | 部品 | 11 | 11 | 19μs |
| React 版 | 利用側の `useState` | 13 | 11 | 21μs |
| React 版を `hono/jsx` で動かす | 部品 | 12 | 14 | 38μs |
| React 版を `hono/jsx` で動かす | 利用側の `useState` | 25 | 27 | 71μs |
| Hono 版（signal） | 部品 | **0** | 8 | 17μs |
| Hono 版（signal） | 利用側の signal をそのまま渡す | **0** | 8 | 28μs |
| Hono 版（signal） | 利用側の signal を `.value` で渡す | 13 | 16 | 70μs |

### 項目が 200 個の一覧で、矢印キーを 1 回押したとき

DOM の変更は、どれも 6 か所。時間は、100 回の中央値を 3 回測った真ん中の値。

| 実装 | Listbox の再描画 | Listbox の時間 | Select の再描画 | Select の時間 |
|---|---|---|---|---|
| React 版（Ark UI） | 1610 | 2.5ms | 1630 | 3.8ms |
| Hono: 部品の本体で `.value` を読む | 1206 | 5.5ms | 1218 | 6.5ms |
| Hono: 属性ごとに `computed` | 0 | 2.6ms | 0 | 4.1ms |
| **Hono: 要素ごとに 1 つの `computed`（配っている形）** | **0** | **1.6ms** | **0** | **2.2ms** |

Select のばらつきは、React 版が 3.0〜4.0ms、本体で読む形が 4.8〜8.9ms、配っている形が 2.2〜2.6ms。

### 言えること

- signal を属性に直接つなぐと、部品の再描画は 0 回になる
- 同じ `hono/jsx` の中では、signal のほうが `useState` より短い（Slider で約半分）
- signal を使っても、部品の本体で `.value` を読むと、React 版より遅い。速くなるのは、属性や文字に signal のまま渡したとき
- signal を細かく分ければ速いわけではない。200 項目では、属性ごとより要素ごとのほうが短い

### 言えないこと

- 「signal 版は React 版より速い」とは言えない。Slider の 17μs と 19μs の差は、ばらつき（14〜34μs）の中に入る。一覧の差には、Ark UI の部品の層が無いことも含まれる
- 体感の速さ。レイアウトと描画を含まず、どれも 1 フレーム（16ms）に収まる
- Firefox、Safari、スマートフォンでの速さ
- 項目の数を増やしたときの伸び方。200 個でしか測っていない

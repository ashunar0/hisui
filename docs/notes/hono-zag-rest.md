# TreeView・Splitter・TagsInput・ColorPicker・DatePicker・Toast の Hono 版のメモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。「Hono に伝える候補」だけは、あさひが使い終わるまで残す。Zag.js のつなぎ方そのものは `hono-zag.md` にある。

## README に足す内容

「React 版との違い」の表に足す行:

| 項目 | Hono 版 |
|---|---|
| TreeView、Splitter、TagsInput、ColorPicker、DatePicker の `value`、`open`、`size` など | 値と signal のどちらも渡せる。signal を渡すと、変わっても利用側は再描画されない |
| `createTreeCollection`、`parseColor`、`parseDate` | `@/components/ui/tree-view`、`color-picker`、`date-picker` から import する（React 版は `@ark-ui/react` から） |
| DatePicker のカレンダーを、外側のフォーカスできない場所を押して閉じたとき | フォーカスが `Trigger` に戻る（React 版は `body` に移る） |

## components.md に足す内容

「Zag.js をつなぐ」に足す:

- **`Context` と `ItemContext` には、`api.value` ではなく `useFields(api)` を渡す。** children の中で読んだ項目が変わったときだけ再描画される。項目の状態は `useFields(computed(() => api.value.getItemState(item.value)))`
- **表や一覧を作る値は、中身が変わったときだけ新しくする。** Zag の `getOffset()` や `getMonthsGrid()` は、呼ぶたびに新しい配列を返す。そのまま読むと、日付にマウスを乗せるたびに表全体が再描画される。手本は `date-picker.tsx` の `useGrid`
- **machine が別の machine の状態を読むときは、親の状態が変わるたびに新しいオブジェクトになる `computed` を渡す。** 同じオブジェクトのままだと、子は変化に気づかない。手本は `toast.tsx` の `parent`（通知の位置は、ほかの通知の高さで決まる）

「共通の関数」の表に足す行:

| 名前 | 使うとき |
|---|---|
| `useKeepFocus()` | 中に何が並ぶか分からない部品で、再描画で外れたフォーカスを戻すとき。`useFields` は中で呼んでいる。元は Pagination にあった |

## `useFields` を作った理由

`hono-basic.md` にある「複数の要素を返す部品を描き直すと、要素が入れ直される」に、TagsInput で当たった。`Context` に `api.value` を渡していると、項目のハイライトが変わっただけで `Context` の中が再描画され、次のことが起きた。

- 削除ボタンを押している途中で要素が入れ直され、クリックが届かない
- タグの編集中に、入力欄のフォーカスが外れる

Menu、Listbox、Select、Combobox でも、`Context` の中にボタンを並べると起きることを、直す前に確かめた。

| 部品 | 直す前 |
|---|---|
| Listbox | Chromium で、ボタンのクリックが届かない |
| Menu、Select、Combobox | Chromium と Firefox で、押したボタンのフォーカスが `body` に移る |

WebKit は、直す前の結果を見ていない。どれも `useFields` と `useKeepFocus` で直した。`scenarios/context.mjs` で、React 版と比べられる。

**まだ起きる場合**: `Context` の中で読んでいる値が、ボタンを押してから離すまでの間に変わるとき。再描画を避けられないので、クリックが届かない可能性がある。シナリオの範囲では起きていない。Hono の不具合が直ればなくなる。

## 決めたことと理由

- Toast の通知は、signal ではなく Zag の store に入れる。部品の外から呼べる点は React 版と同じ。サーバーの `Toaster` は何も描かないので、store に通知が残っていても、ほかの人の HTML には出ない。store に通知を入れてから `renderToString` で描き、`<div></div>` になることを確かめた
- TreeView の枝は、Zag の `hidden` だけで開閉する。React 版は Ark UI の Collapsible を重ねているが、CSS はその属性を使っていない
- `zag/` に足したのは `use-fields.ts` だけ。`hono-jsx/` には `useKeepFocus` を移した

**React 版にあって、Hono 版に無いもの**（説明ページとデモで使っていない）

- 全部品: `RootProvider`
- DatePicker: `MonthSelect`、`YearSelect`、`WeekNumberHeaderCell`、`WeekNumberCell`、`ValueText` の children に関数を渡す使い方
- Toast: `Toast.Root` の `asChild`
- ColorPicker: `ChannelSliderValueText` の数値の書式は `en-US` だけ。React 版は、利用側が Ark UI の `LocaleProvider` を使えば変えられる

## 操作の比較で残る違い

| 違い | 理由 |
|---|---|
| DatePicker の「マウス」 | カレンダーの外側を押して閉じると、Hono 版は `Trigger` にフォーカスが戻る。Zag は、押した場所がフォーカスできなければ戻すと決めている。React 用の Zag は、決めた直後に値を読むと古い値が返るので、戻らない。フォーカスを除くと違いは 0 件 |
| Toast の「待つ」 | 閉じた直後の、移動の途中を比べているため。位置が数 px ずれる。止まるまで待つと違いは 0 件 |
| Dialog の `date&nonmodal outside` | 1 行目と同じ |

HTML の違いは次の 3 つだけ。見た目と操作には関係しない。

- TreeView の枝: React 版だけに、Collapsible の `id`、`data-collapsible`、`--height` などがある。React 版は、最初から開いている `branch-content` に `data-state` が付かない
- DatePicker: 期間を選ぶときと、月や年の表から始めたとき、React 版は最初の日の表の `aria-label` が違う（「March 2025 - March 2025」など）。main を取り込む前の React 版と比べた結果で、取り込んだあとは比べ直していない
- Toast の `root`: Hono 版だけに `dir="ltr"` がある

## lucide のアイコンの class が消える原因

`src/hono/lib/slot.ts`。`hono-zag.md` の「残っている問題」にあったもの。

Slot は、slot と子のどちらにも class が無いとき、`class: undefined` を子に渡す。lucide のアイコンは、受け取った props を、自分で作った `className` の後ろに広げる。そのため undefined で上書きされ、属性が消える。`Icon` の中に置いたアイコンで起きる（`<Icon><ChevronDown /></Icon>`）。

`hisui-review` が同じファイルを直しているので、変更していない。どちらにも class が無いときは `class` を渡さないようにすれば直るはず（試していない）。`zag/part.tsx` の `asChild` も、子の `className` を `class` に変えて渡すので、`className` だけを読む部品を子にすると同じ種類の問題が起きうる（コードを読んだ範囲）。

## React 版に直してほしいこと

- `toaster.update(id, 関数)`: 型では関数を渡せるが、React 版の `update` は `{ ...data, id }` とするので、関数の中身が捨てられる（コードを読んだ範囲）。Hono 版は store に渡すようにした
- `toaster` の `create` と `update`、入れ物を Dialog へ移す `moveToastHost` は、React 版と Hono 版に同じ内容がある。素の JS のファイルに分ければ 1 つになる

## Hono に伝える候補（Hono への投稿はしていない）

新しく見つけたものは無い。**signal の中のオブジェクトを、読んだ項目だけ追う方法が無い**ことは、使いにくかった。

```tsx
const state = signal({ open: false, highlighted: "a" });

function Label() {
  return <p>{state.value.open ? "開" : "閉"}</p>; // highlighted だけが変わっても再描画される
}
```

項目ごとに `computed` を作れば避けられる。ただし、状態を 1 つのオブジェクトで返すライブラリを children に渡す部品では、利用側がどの項目を読むか分からないので、全項目の `computed` を先に作ることになる（`useFields`）。

既にある候補に当たった回数:

| 候補 | 回数 | 場所 |
|---|---|---|
| 複数の要素を返す部品を描き直すと、要素が入れ直される（`hono-basic.md`） | 5 | TagsInput、Menu、Listbox、Select、Combobox の `Context` |
| effect が DOM の更新より先に動く | 1 | Toast の入れ物を置く処理 |
| signal として使わないものを、1 回だけ作って持つ方法が無い | 1 | Toast の入れ物 |

## 残っている問題

- サーバーで `toaster.create` を呼ぶと、描かれないまま store に残り、増え続ける。React 版も同じ。ブラウザだけで呼ぶ

## 確かめていないこと

- 実機の Safari、iPhone、Android、読み上げソフト。Toast は `aria-live` の属性が React 版と同じことだけを確かめた
- ColorPicker のスポイト（`EyeDropperTrigger`）を押したあとの動作
- DatePicker への貼り付け。React 版の `onBeforeInput` は React が独自に補うイベントで、Hono 版はブラウザの `beforeinput` をそのまま受ける

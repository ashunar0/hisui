# Zag の部品の Hono 版の作り方

README と `docs/components.md` に移す内容。移したら、このファイルは消す。「Hono に伝える候補」だけは、あさひが使い終わるまで残す。

## 始め方

React 版で Ark UI を使っている部品は、Hono 版では `@zag-js/<name>` を `src/hono/ui/zag/` で signal につなぐ。手本は `listbox/`（1 つの要素の中で完結する）、`select/`（浮かせて出す、Field とフォームにつなぐ）、`menu/`（入れ子にできる）。

1. `pnpm add -D -E @zag-js/<name>@<バージョン>`。バージョンは `@ark-ui/react` の中の Zag と同じにする（今は 1.49.2）
2. `src/hono/ui/<name>/` に `<name>.tsx` と `index.ts` を作る
3. Ark UI の `node_modules/@ark-ui/react/dist/components/<name>/*.js` を開き、各部品が呼んでいる `api.get〇〇Props` と、足している属性や要素を写す
4. `pnpm build:registry`、`pnpm check:hono`、`pnpm lint`
5. React 版と比べる（`hisui-hono.md` の「手で書く部品の作り方」）

```tsx
function Root({ children, ...props }: RootProps) {
  const [machineProps, rootProps] = listbox.splitProps(props as listbox.Props);
  const { api } = useMachine(listbox.machine, listbox.connect, machineProps);
  return (
    <ListboxContext.Provider value={api}>
      {usePart("div", () => api.value.getRootProps(), rootProps)}
    </ListboxContext.Provider>
  );
}

function Label(props: PartProps<"span">) {
  const api = useListbox();
  return usePart("span", () => api.value.getLabelProps(), props);
}
```

| 名前 | すること |
|---|---|
| `useMachine(machine, connect, props)` | machine を動かし、`{ api, service }` を返す。`api` は `connect` の結果の signal |
| `usePart(要素, () => Zag の props, 利用側の props)` | 属性とイベントを付けた要素を返す。`asChild`、`ref`、利用側のイベントも合わせる |
| `createListCollection({ items })` | Listbox、Select、Combobox に渡す項目の一覧。3 つの部品からも export する |
| `MachineProps<P>` | machine の props の型。イベントのほかは、値でも signal でも受け取る |
| `PartProps<"div">` | 部品の props の型。`asChild` を含む |

### 守ること

- **部品の本体で `api.value` を読まない。** 読むと、状態が変わるたびに再描画される。`usePart` に渡す関数の中か、`computed` の中で読む
- **要素を出すかどうかは、その条件だけの `computed` を読む。** `listbox.tsx` の `Empty` は `size === 0` だけを見るので、0 件になったときと戻ったときだけ再描画される
- **文字は `computed` をそのまま子に渡す**（`ValueText`）
- **項目の中の部品に渡す値は、`computed` を context に入れる**（`ItemPropsContext`）。オブジェクトをそのまま入れると、項目が再描画されるたびに中も再描画される
- `usePart` は中で signal を作る。`if` の中や、`return` したあとで呼ばない
- machine に渡す `collection` などを利用側で作り直しても、`useMachine` が変化を見つける

### 浮かせて出す部品

React 版と同じく、Content の中に `Portal` と `Positioner` を書く。`Portal` は、Dialog と Popover の中ではその中の `layer` に、外では `body` の直下に描く。Menu、Select、Combobox で、3 つの場所のどれでも手前に出て押せることを確かめた。

Ark UI の `lazyMount`、`unmountOnExit`、`present` などは無い（下の「React 版に無いもの」）。

## 仕組みと、そうした理由

### `callTrackers` を使わずに済んだ

利用側が `open` などを変えたときは、machine に新しい値と見比べさせる必要がある。試作は、`@zag-js/vanilla` の公開されていない `callTrackers` を呼んでいた。公開されている `updateProps({})` に替えた。空のオブジェクトなら前の props に何も足されず、見比べる処理だけが動く。props は、machine が `computed` から直接読む。

公開されたものだけを使うので、`@zag-js/*` のバージョンは固定せずに配る。確かめたのは 1.49.2 だけ。

### 属性の変化は、要素に直接書く

`usePart` は、最初の属性だけを Hono に渡す。そのあとは、要素ごとに 1 つの `computed` を `subscribe` し、変わった属性だけを書く。

- 部品が再描画されない
- `asChild` の相手には、signal ではなく値が渡る。Button など、どの部品でもそのまま使える
- `style` を 1 つずつ書ける。Zag は位置（`--x` など）を要素の `style` に直接書くが、Hono は `style` が変わると全部を消して書き直す。そのまま渡すと、開いた Menu の位置が消える

### machine の props の計算を使い回す

`VanillaMachine` は、props を 1 つ読むたびに、全部の既定値を作り直す。`useMachine` は、props が変わるまで前の結果を返す。これが無いと、下の表の「配っている形」は 1.6ms ではなく 4.9ms になる。

## 項目が 200 個の一覧で、矢印キーを 1 回押したとき

| 実装 | Listbox の再描画 | Listbox の時間 | Select の再描画 | Select の時間 |
|---|---|---|---|---|
| React 版 | 1610 | 2.5ms | 1630 | 3.8ms |
| Hono: 本体で `.value` を読む | 1206 | 5.5ms | 1218 | 6.5ms |
| Hono: 属性ごとに `computed` | 0 | 2.6ms | 0 | 4.1ms |
| **Hono: 要素ごとに 1 つの `computed`（配っている形）** | **0** | **1.6ms** | **0** | **2.2ms** |

DOM の変更は、どれも 1 回につき 6 か所。

- 再描画は、部品の関数が呼ばれた回数。React 版の数には、hisui と Ark UI の両方の部品が入る
- Chromium、本番用のビルド、100 回の中央値を 3 回測った真ん中の値。イベントを送ってから、DOM の変更が終わるまで。レイアウトと描画は含まない。5 人が同時に作業している Mac で測ったので、小さな差に意味は無い。特に Select の計測はばらつきが大きく、React 版は 3.0〜4.0ms、本体で `.value` を読む形は 4.8〜8.9ms だった。配っている形は 2.2〜2.6ms
- 再描画が 0 回でも、項目 200 個ぶんの属性の計算（要素 600 個）は毎回動く。`connect` が状態を 1 つのオブジェクトで返すので、どの項目に関係する変化かを signal が知らないため
- 属性ごとに `computed` を作る形は、Slider と同じ書き方。要素が少なければこれでよいが、200 項目では signal が約 5000 個になり、つなぐ処理のほうに時間がかかる

## React 版との違い

README の「React 版との違い」の表に足す行。

| 項目 | Hono 版 |
|---|---|
| Menu、Listbox、Select、Combobox、Command の `open`、`value`、`collection` など | 値と signal のどちらも渡せる。signal を渡すと、変わっても利用側は再描画されない |
| `Context` と `ItemContext` | React 版と同じく、ただの値が渡る（Dialog などは signal）。状態が変わると、その中だけが再描画される |
| Combobox で項目を選んだとき | `onValueChange` が先、`onOpenChange` があと（React 版は逆） |
| `HiddenSelect` の `option` | 選択中のものに `selected` が付く。JS が動く前のフォームでも値が送られる |

- **無いもの**: `RootProvider`（Listbox と Command だけある）、`lazyMount`、`unmountOnExit`、`present`、`onExitComplete`。説明ページとデモで使っていない。閉じるアニメーションを付けるときは、`@zag-js/presence` をつなぐ必要がある
- Listbox だけは、`RootProvider` と `useListbox` を作った。Command の React 版が `Listbox.RootProvider` を使っていて、あれば Command を生成で作れるため。`parts.json` の Command は `generate` に移した
- `useListCollection` は、`collection`、`filter`、`set`、`reset` だけを返す。`insert`、`remove` などは無い
- 別の部品の `asChild` で包んだとき、`Menu.Trigger` の `data-scope` と `data-part` は `menu` と `trigger` のまま（React 版は外側の部品の値になる）

操作の比較で残る違い。Combobox の順番のほかは React 版の側の問題で、Hono 版は直す必要が無い。

| 違い | 理由 |
|---|---|
| Menu のサブメニュー（`strict`） | React 版は、StrictMode だとサブメニューが開かない |
| Combobox の「マウス」「クリア」「制御」「Dialog の中」「Popover の中」 | 上の表の、呼ばれる順番の違い。React 用の Zag は値の変更を少し遅らせ、`@zag-js/vanilla` はその場で変える。順番を除くと違いは 0 件 |
| Listbox の「Dialog の中」、Command の「制御」 | 項目を押したあとに入力欄を押すと、React 版だけ候補の表示が消える。候補の表示を除くと違いは 0 件。Enter を押すと選ばれるので、表示されるほうが正しい。Zag が描画のあとに内部の値を変えるため |
| Dialog の中で、最初から開いた Menu | React 版は、Zag が動き出したときに Content がまだ無く、`--layer-index` が付かない |

## 残っている問題

- `Context` に渡す値は、ハイライトの移動などでも変わり、`Context` の中が再描画される。Hono 5.0.3 は、複数の要素を返す部品の後ろに別の要素があると、再描画のたびに要素を入れ直す（`hono-basic.md`）。そのため、`Context` の中にボタンや入力欄を並べると、クリックが届かないことがある。`worktree-hono-zag-rest` の `useFields`（読んだ項目が変わったときだけ再描画する）が main に入ったら、Menu、Listbox、Select、Combobox の `Context` と `ItemContext` も置き換える
- Menu のデモで、lucide のアイコンの `class` が Hono 版で消える。見た目は変わらない。原因は調べていない

## 踏みやすい間違い

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `@zag-js/vanilla` の `normalizeProps` を使う | イベントが 1 つも届かない。名前が `onkeydown` のように小文字になるため | `useMachine` が渡すものを使う |
| `@zag-js/vanilla` の `updateProps` に関数や値を渡す | 呼ぶたびに前の props を包んで残り、増え続ける | 空のオブジェクトを渡す（`useMachine` が呼ぶ） |
| `<select>` に `value` を渡す | `multiple` のとき、選択がすべて外れる | Zag が選択を書き込むので、渡さない |

## Hono に伝える候補（Hono への投稿はしていない）

5.0.3 で動かして確かめた。

**属性をまとめて signal で渡す方法が無い**

```tsx
const props = computed(() => api.value.getItemProps({ item }));
<div {...props.value} />;  // 部品ごと再描画される
<div {...props} />;        // value、peek、subscribe という属性が付く
```

Zag のように「状態から属性のオブジェクトを作る」ライブラリをつなぐと、属性の名前ごとに `computed` を作るか、`ref` で要素を受け取って自分で書くことになる。今回は後者にした。

**`style` の一部だけが変わっても、全部を消して書き直す**

```tsx
const color = signal("red");
<div id="a" style={computed(() => ({ color: color.value }))} />;

document.getElementById("a").style.setProperty("--x", "10px"); // 描画のあとに、外のライブラリが書く
color.value = "blue"; // --x も消える
```

React は、前の `style` と比べて変わったものだけを書く。Zag や Floating UI のように、位置を要素に直接書くライブラリと組み合わせると問題になる。

**`hisui-hono.md` にある問題に当たった回数**（つなぐ仕組みと 5 部品の合計）

| 問題 | 回数 | 場所 |
|---|---|---|
| effect が DOM の更新より先に動く | 4 | `useMachine` 2、Menu の入れ子と `onSelect` |
| signal として使わないものを、1 回だけ作って持つ方法が無い | 4 | `useMachine` 2、`usePart` 2 |
| effect の中で props を読んでも、変化を追わない | 2 | `useMachine`、Menu の `onSelect` |
| signal かどうかを調べる関数が無い | 2 | `useMachine`、`usePart` |

## 確かめていないこと

- 実機の Safari、iPhone、Android、読み上げソフト、長押し
- 1.49.2 以外の `@zag-js/*`
- 実際の変換ソフト。変換中のイベントは、Chromium で DevTools のプロトコルから発生させて、React 版と同じになることを確かめた（Combobox と Listbox の入力欄）
- 時間は Chromium だけで測った

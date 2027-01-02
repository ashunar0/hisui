# Hono 版の書き方

> この文書は、ソースをコピーする CLI（`hisui-ui`）の Hono 版の説明。npm のパッケージ（`@hisui-ui/react`・`@hisui-ui/hono`）については、[design-css への載せ替え](design-css-plan.md)と、[React 版](../packages/react/README.md)・[Hono 版](../packages/hono/README.md)の README にある。

hisui の Hono JSX 版を足す・直すときの決まり。Hono 5.0.3 の `hono/jsx` と `hono/jsx/signal` で書く。

HTML の形、CSS、素の JS は React 版と共通なので、先に [components.md](components.md) を読む。使う側から見た React 版との違いは [README.md](../README.md)、Hono そのものの問題は [hono-feedback.md](hono-feedback.md) にある。

## 置き場所

| 場所 | 中身 | 編集 |
|---|---|---|
| `src/hono/parts.json` | 全部品の分類 | 手で編集する |
| `src/hono/ui/<name>/` | 手で書く Hono 版。`<name>.tsx` と `index.ts` だけを置く | 手で編集する |
| `src/hono/lib/slot.ts` | Hono 版の Slot | 手で編集する |
| `src/hono/generated/<name>/` | React 版から生成した Hono 版 | 編集しない |
| `registry/hono/` | 目録 | 編集しない |

- CSS と素の JS は、`src/components/ui/<name>/` のものが目録に入る。Hono 用のフォルダには置かない
- `pnpm build:registry` が React と Hono の両方を作り、`pnpm check:hono` が型検査をする
- 生成したファイルもコミットする。CLI は GitHub のタグにあるファイルをそのまま取得する

### 部品の分類

`parts.json` で、`src/components/ui/` の全フォルダを 3 つに分ける。書き忘れると `pnpm build:registry` が失敗する。

| 分類 | 中身 |
|---|---|
| `generate` | React 版から生成する。使える hooks は `createContext`、`useContext`、`useId` だけ |
| `manual` | 手で書く |
| `none` | Hono 版を作らない。理由も書く |

- 先に `generate` を検討する。AlertDialog のように、状態を持つ部品を組み合わせただけなら生成できる
- hooks を使う部分が小さければ、別のファイルに分けて、そのファイルだけを `src/hono/ui/<name>/` に手で書ける。手本は `table/use-table-sort.ts`

### 生成

`scripts/hono-transform.mjs` が、TypeScript の構文木で場所を探し、import、型の名前、要素の属性名（`htmlFor` など）、`event.currentTarget` の型を置き換える。

決めていない書き方（ほかの hooks、知らない属性や型）があると、ファイル名と行番号を表示して失敗する。`hono-transform.mjs` に足すか、`manual` に移す。

## 手で書く部品

手本:

| 見たいこと | ファイル（`src/hono/ui/` から） |
|---|---|
| 状態が 1 つ | `password-input/` |
| 素の JS を使う | `dialog/` |
| 浮かせて出す | `popover/`（共通の部分は `popup/`） |
| 入力欄の値を持つ | `number-input/`、`slider/` |
| Zag.js を使う | `listbox/`、`select/`、`menu/` |

1. `<name>.tsx` と `index.ts` を作る。`index.ts` は React 版と同じ内容にする
2. ほかの部品は `../portal`、素の JS は `./<name>-behavior`、CSS は `./<name>.css` で import する。利用側では 1 つのフォルダに入るので、React 版と同じ書き方になる
3. `pnpm build:registry`、`pnpm check:hono`、`pnpm lint` を実行する
4. React 版と同じ操作で比べる（「確かめ方」）

### 共通の関数（`hono-jsx/`）

`src/lib/` に置くと `hisui add` では更新されないので、目録の部品として配る。

| 名前 | 使うとき |
|---|---|
| `ComponentProps<"button">` | props の型。`hono/jsx` には無い |
| `MaybeSignal<T>`、`read()` | 値でも signal でも受け取る props |
| `useControllable(value, 既定値, onChange)` | `open` / `defaultOpen` / `onOpenChange` のような組。signal と、変更する関数を返す |
| `useOnce(create)` | `createDialogBehavior` のように、1 回だけ作るもの |
| `useElementRef(ref, attach)` | 要素を素の JS に渡す ref。利用側の ref にも渡す |
| `afterUpdate(run)` | effect の中で DOM を触るとき |
| `syncInput(input, value)` | 入力欄の値を部品が持つとき。`onChange` の最後に呼ぶ |
| `useValues({ open, setOpen })` | `Context` の children と `useSidebar()` に渡すもの |
| `useKeepFocus()` | 再描画で外れたフォーカスを戻すとき。`useValues` と `useFields` が中で呼ぶ |

浮かせて出すものの描画先は、`../portal` の `useLayer()` で作る。

```tsx
const requests = signal(0); // 利用側が断ったときも sync し直すために数える
const [open, setOpen] = useControllable(openProp, defaultOpen, (next) => {
  requests.value++;
  onOpenChange?.({ open: next });
});
const contentRef = useElementRef(ref, behavior.attach);
effect(() => {
  const isOpen = open.value; // afterUpdate の外で読む
  void requests.value;
  return afterUpdate(() => behavior.sync(isOpen, config));
});
```

### signal を渡すか、値を渡すか

| 場所 | 渡すもの |
|---|---|
| 部品の中の context | signal。属性と文字に `computed` でつなぐ |
| 利用側に渡す `Context` の children、`useSidebar()` | 値に見えるオブジェクト（`useValues`、Zag.js の部品は `useFields`） |
| 利用側から受け取る `value`、`open` など | 値でも signal でもよい（`MaybeSignal`） |
| 利用側から受け取る `disabled`、`invalid` など | 値だけ。部品や Field の値と合わせて計算するため |

利用側に signal を渡さないのは、`open ? "開" : "閉"` と書いたときに、型エラーも出ないまま常に真になるため。`useValues` と `useFields` は、項目を読んだときに signal を読むので、再描画されるのは `Context` の中だけで、読んだ項目が変わったときに限られる。React 版のコードもそのまま動く。

### 書き方の決まり

- **値から決まる属性、`style`、文字は、`computed` を JSX に直接渡す。** 部品の本体で `.value` を読むと、値が変わるたびに再描画される。`style` は、オブジェクト全体を返す `computed` にする
- **描画のたびに実行したい effect は、props を入れたオブジェクトを返す `computed` を読む。** 再描画でも signal の変化でも、新しいオブジェクトになる（`popup/popup.tsx` の `useHoverPopup`）
- **親の effect は、子の effect より先に動く。** React とは逆。子の要素を操作したあとの処理は、親の effect に順番どおりに書く
- **素の JS に「最新の設定を返す関数」を渡すときは、`computed` の `peek` を渡す**（`carousel.tsx` の `config.peek`）
- `ref` の関数を自分で書かず、`useElementRef` を使う。その場で書くと、再描画のたびに後片付けが動き、開いているものが閉じる
- Checkbox だけは、`checked` に signal を渡したときだけ、断った変更を元に戻す。値の `checked` は最初の状態としても使うので、戻すと押せなくなる

## Zag.js をつなぐ（`zag/`）

React 版で Ark UI を使っている部品は、`@zag-js/<name>` を `src/hono/ui/zag/` で signal につなぐ。

1. `pnpm add -D -E @zag-js/<name>@<バージョン>`。バージョンは `@ark-ui/react` が使う Zag.js と同じにする
2. Ark UI の `node_modules/@ark-ui/react/dist/components/<name>/*.js` を開き、各部品が呼んでいる `api.get〇〇Props` と、足している属性や要素を写す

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
| `useFields(api)` | `Context` と `ItemContext` の children に渡すもの |
| `createListCollection({ items })` | Listbox、Select、Combobox に渡す項目の一覧 |
| `MachineProps<P>`、`PartProps<"div">` | machine の props の型と、部品の props の型 |

### 守ること

- **部品の本体で `api.value` を読まない。** `usePart` に渡す関数の中か、`computed` の中で読む
- **要素を出すかどうかは、その条件だけの `computed` を読む**（`listbox.tsx` の `Empty`）
- **文字は `computed` をそのまま子に渡す**（`ValueText`）
- **項目の中の部品に渡す値は、`computed` を context に入れる**（`ItemPropsContext`）。オブジェクトのまま入れると、項目の再描画で中も再描画される
- **表や一覧を作る値は、中身が変わったときだけ新しくする。** `getOffset()` や `getMonthsGrid()` は、呼ぶたびに新しい配列を返す。手本は `date-picker.tsx` の `useGrid`
- **machine が別の machine の状態を読むときは、親の状態が変わるたびに新しいオブジェクトになる `computed` を渡す**（`toast.tsx` の `parent`）
- `usePart` と `useFields` は中で signal を作る。`if` の中や、`return` したあとで呼ばない
- 浮かせて出す部品は、Content の中に `Portal` と `Positioner` を書く

### こう作った理由

- **属性の変化は、`usePart` が要素に直接書く。** 最初の属性だけを Hono に渡し、あとは要素ごとに 1 つの `computed` を `subscribe` して、変わった属性だけを書く。再描画が起きず、`asChild` の相手には signal ではなく値が渡る。Zag.js が要素の `style` に書いた位置も消えない
- **属性ごとに `computed` を作らない。** 200 項目の一覧では signal が約 5000 個になり、時間がかかる（[計測](hono-feedback.md#計測)）。要素の少ない Slider などは、属性ごとでよい
- **`select` の `value` は Hono に渡さない。** 渡すと、再描画のたびに選択が戻り、違う値が送信される。最初の選択は `option` の `selected` で表す
- **`useMachine` は、props の計算の結果を使い回す。** `VanillaMachine` は、props を 1 つ読むたびに全部の既定値を作り直す
- **利用側が `open` などを変えたときは、`updateProps({})` を呼ぶ。** 公開された関数だけで、machine に新しい値と見比べさせるため
- **Toast の通知は、signal ではなく Zag.js の store に入れる。** 部品の外から呼ぶため。store はモジュールの直下にあるが、サーバーの `Toaster` は何も描かないので、ほかの人の HTML には出ない

### Zag.js の間違いやすい所

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `@zag-js/vanilla` の `normalizeProps` を使う | 名前が `onkeydown` のように小文字になり、イベントが 1 つも届かない | `useMachine` が渡すものを使う |
| `updateProps` に関数や値を渡す | 呼ぶたびに前の props を包んで残り、増え続ける | 空のオブジェクトを渡す |

### 作っていないもの

説明ページとデモで使っていない。足すときは Ark UI の実装を写す。

- `RootProvider`（Listbox と Command にはある）、`lazyMount`、`unmountOnExit`、`present`、`onExitComplete`。閉じるアニメーションには `@zag-js/presence` が要る
- DatePicker の `MonthSelect`、`YearSelect`、`WeekNumberHeaderCell`、`WeekNumberCell`、`ValueText` の children に関数を渡す使い方
- `Toast.Root` の `asChild`、`useListCollection` の `insert` と `remove`

## 間違いやすい所

### signal

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| effect の中ですぐに DOM を触る | 最初は要素が無い。更新のときも、更新前の DOM を見る | `afterUpdate` |
| `afterUpdate` の中で signal を読む | 変化を追わない | 外で読んで、変数に入れる |
| effect の中で props を読む | props が変わっても動かない | `computed(() => props)` を通して読む |
| `{open && <p />}` | signal そのものは常に真なので、いつも表示される | `{open.value && <p />}` |
| signal の `disabled` を `disabled \|\| …` で計算する | 常に真になり、いつも無効になる | 値だけを受け取る。`Slot` で利用側の部品に渡すときも `.value` を渡す |
| `ref={signal}` | 要素が入らない。エラーも出ない | 関数で受け取る |
| `let` や、その場で作った関数に値を残す | 再描画で消える | `signal` か `useOnce` |
| 部品の外で signal を作る | サーバーの全リクエストで共有される。5.0.3 は書き込みを無視して警告を出す | 部品の中で作る |

### 要素と属性

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `aria-expanded={真偽の signal}` | ブラウザ側で `""` か属性なしになる | `computed(() => (open.value ? "true" : "false"))` |
| `spellcheck={false}` | ブラウザ側で属性が消え、スペルチェックが有効のまま | 文字列の `"false"`。型が合わないので `password-input.tsx` の書き方にする |
| `defaultChecked` / `defaultValue` を要素に渡す | `defaultchecked` という属性になり、初期値にならない | `checked` / `value` |
| `<select>` に `value` を渡す。`value={undefined}` も | 再描画のたびに、選択が戻る | `option` の `selected` |
| `htmlFor` を書いたあとに `{...props}` を広げる | 利用側が `for` を渡すと、サーバー側で両方が出て、先に書いたほうが使われる | `for`。`tabindex` なども HTML の名前で書く |
| `Omit<JSX.IntrinsicElements["button"], "type">` | 残りの props の型がすべて `any` になる | `ComponentProps<"button">` |
| `append` / `prepend` に要素を渡す | Cloudflare Workers の型があるプロジェクトで型エラーになる | `appendChild` / `insertBefore` |

### イベントと入力欄

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `onBlur` で、中の要素からフォーカスが外れたことを見る | 親まで伝わらない（React では伝わる） | `onFocusOut` |
| `onFocus` の中で文字を選択する | WebKit は `focus` のあとで選択範囲を戻すので、選択されない | `onFocusIn` |
| `onSelect` でカーソルの移動を知る | 文字を選択したときしか呼ばれない | `document` の `selectionchange` |
| 値が変わらなければ、画面も変わらないと思う | 利用側が変更を断っても、ブラウザが変えた `open`、`checked`、`value` が残る | 入力欄は `syncInput`。ほかは `queueMicrotask` で signal の値に合わせる |
| range の `min` と `max` だけを変える | ブラウザが入力欄の値を範囲に収め、signal とずれる | 再描画のあとにも `syncInput` を呼ぶ（`slider.tsx`） |
| `hydrateRoot` で DOM が引き継がれると思う | 中身を作り直すので、入力中の文字とフォーカスが消える | 5.0.3 では避けられない（Hono の PR #5619） |

## 確かめ方

`playground/check` で、React 版と Hono 版に同じ操作をして比べる。準備は [components.md](components.md#確かめ方) と同じ。

```bash
cd playground/check
sh react/serve.sh 5451 ../../src
RUNTIME=hono sh react/serve.sh 5452 ../../src
node operate.mjs scenarios/<name>.mjs http://localhost:5451 http://localhost:5452
```

- `RUNTIME=hono` は、`react/pages/` の画面を書き換えずに、部品だけを Hono 版にしてビルドする。画面の側で違いを吸収するものは `react/runtime.ts` に置く
- `scenarios/rerender.mjs`: 操作してから、親を再描画し、フォームをリセットする。送られる値が変わらないことを見る。**値を持つ部品を足したら、`react/pages/rerender.tsx` にも足す**
- `scenarios/context.mjs`: `Context` の中に並べたボタンのクリックとフォーカス
- 利用側の signal で制御する使い方は、`playground/hono/signal/samples-signal.tsx` に足し、`scenarios/samples.mjs` で確かめる。`demo-signal.tsx` は実験ブランチ（`signal/b/`）と共用なので、`b/` に無い部品は足さない
- recharts は `hono/jsx` でビルドできないので、`RUNTIME=hono` では `chart` の画面を空にしている

### 受け入れた違い

`operate.mjs` で「違う」になるが、直さないもの。

| シナリオ | 違い |
|---|---|
| Tooltip の「ほかの Tooltip へ移る」 | ブラウザの `pointerleave` と `pointerenter` の間で、前の Tooltip が閉じる。`closeDelay={0}` のときだけ |
| NumberInput（Firefox） | React 版は、`insertText` のときに同じ値で `onValueChange` を 2 回呼ぶ。Hono 版は 1 回 |
| Combobox | `onValueChange` が先、`onOpenChange` があと。React 版は逆 |
| Listbox の「Dialog の中」、Command の「制御」 | 入力欄を押すと、React 版だけ候補の表示が消える |
| Menu のサブメニュー（`strict`） | React 版は、StrictMode だとサブメニューが開かない |
| DatePicker の「マウス」、Dialog の「date&nonmodal outside」 | 外側を押して閉じると、Hono 版は `Trigger` にフォーカスが戻る |
| Carousel の「自動再生」 | まれに出る。スライドの移動の途中を比べたとき。ページの番号と `onPageChange` は同じ |
| Toast の「待つ」 | 移動の途中を比べるので、位置が数 px ずれる |
| Button の「押せる」「無効」 | React は合成イベントを使うので、外側の要素で見た `defaultPrevented` が違う。シナリオが無効なボタンに `dispatchEvent` で送るクリックも、React だけが捨てる。利用者の操作では差が出ない |
| `shared` の「ref の後片付け」（`strict`） | React 版は、StrictMode だと ref が 2 回呼ばれる |
| PinInput の「制御のリセット」 | [known-issues.md](known-issues.md) |
| Checkbox の「断る」 | 値で渡したときは元に戻さない |

# 部品の書き方

hisui の部品を、Ark UI と Tailwind のクラスから、Web 標準の要素と生の CSS に移すときの決まり。React 版と Hono JSX 版の両方に使う。

README とコードのコメントに書いてあることは繰り返さず、場所だけを示す。「推測:」と付けたもの以外は、決まったことか、動かして確かめたこと。

- 使う側から見た仕様（CSS のファイル、属性の値、対応ブラウザ）: [README.md](../README.md)
- 属性の取り決め: kohaku の[マークアップの契約](https://github.com/ashunar0/kohaku-ui/blob/main/docs/contract.md)

## いまの状態（2026-12-16）

- 40 部品を CSS に移した。Menu だけが Ark UI で動き、ほかは Ark UI に依存しない。残りは 26 部品
- Popover、Tabs、Menu は、残りの部品の見本。Tooltip と HoverCard 用に、共通の `popup/` がある
- Hono 版の部品は、まだ配っていない。`playground/hono/signal/` に PasswordInput、Dialog、Popover、Tabs、Menu の試作がある

## 3 層に分ける

| 層 | 中身 | 置き場所 | React と Hono |
|---|---|---|---|
| 見た目 | CSS と、HTML の形（要素、`data-*`、`aria-*`） | `src/components/ui/<name>/<name>.css` | CSS は同じファイル。HTML の形は同じにする |
| 動き | フォーカスの復帰、Esc、キーボード操作など | `src/components/ui/<name>/<name>-behavior.ts` | 同じファイル |
| 状態 | 開いているか、選択中の値など | `<name>.tsx` | React は hooks、Hono は signal で別々に書く |

動きを素の JS に分けるのは、複数の部品や React と Hono で共有する分量があるときだけ。PasswordInput のように状態を 1 つ切り替えるだけなら、tsx に書く。

## 部品の分け方

上から順に検討し、当てはまったものにする。Popover、Tabs、Menu は移し終わった。

1. **標準の要素だけ**: ブラウザの動作と、状態を持つ tsx だけで足りる
2. **標準の要素 + 共通の JS**: 短い JS を足せば、キーボード操作と読み上げを保てる
3. **Zag.js のまま**: 文字入力での候補の移動、サブメニュー、日付の計算などがあり、自作すると操作や読み上げの質が落ちる。見た目だけを CSS に移す

| 分け方 | 部品（かっこ内は、共通の JS の行数の見積もり） |
|---|---|
| 標準の要素だけ（6） | Toggle、ToggleGroup、Steps、PinInput、QrCode（コードの生成は `uqr`）、Sidebar |
| 標準 + 共通の JS（11） | Popover / Tooltip / HoverCard（3 つで `popup/` を共有）、Drawer（Dialog の JS を使う）、Tabs、Clipboard（20）、Editable（60）、FileUpload（60）、NumberInput（90）、Slider（60）、Carousel（120） |
| Zag.js のまま（10） | Combobox、Select、Listbox、Menu、DatePicker、ColorPicker、TagsInput、TreeView、Splitter、Toast |
| その他（2） | Command は Dialog と Listbox を組み合わせる。Chart は recharts が React 専用なので、Hono 版を作らない |

- Select は、Firefox が `appearance: base-select` に対応したら見直す
- PinInput は入力欄 1 つに変える。見た目はマスのままにする。HTML の形と props が変わる
- `popover` と anchor positioning は、Chromium 160 / Firefox 162 / WebKit 27.2 のすべてで使える

### 無くす動作

README の「対応ブラウザ」の、見劣りするだけなら補わない、という基準で受け入れた。

- ToggleGroup: 矢印キーでの移動
- NumberInput: ドラッグでの増減（Scrubber）と、通貨などの書式
- Drawer: スワイプで閉じる操作

公開するときに、無くした props と動作を利用者に伝える。部品ごとに、無くしたものをコミットメッセージに書いておく。

### 順番

1. 4 つに分けて並列で進める
   - Tooltip、HoverCard、Drawer
   - Toggle、ToggleGroup、Steps、PinInput、QrCode、Sidebar、Clipboard
   - NumberInput、Slider、Editable、FileUpload、Carousel
   - Zag.js の残り。Listbox、Select、Combobox を先に、DatePicker と ColorPicker を最後にする
2. Toast、Command、Chart

並列で進めるときは、`registry/`、README、`part.css`、`playground/hono/page.tsx` がぶつかりやすい。取り込む側でまとめて直す。

## HTML と CSS の書き方

### 属性

- 部品の名前は `data-scope`、中の要素の名前は `data-part`。**`{...props}` より後ろに書く。** `asChild` で別の部品と重なったときも、自分の CSS が当たるようにするため
- 見た目の指定（`data-tone`、`data-emphasis`、`data-size` など）は `{...props}` より前に書く。既定の値は、指定がなければ属性を出さず、CSS の側で決める
- 真偽の `data-*` は、真なら `""`、偽なら `undefined`（属性なし）
- `className` はそのまま渡す。CSS に移した部品では `cn()` を使わない

### 状態

標準の疑似クラスと属性で表す。`:checked`、`:disabled`、`[open]`、`[aria-invalid="true"]`、`[aria-current="page"]` など。`data-state` は、標準で表せないときだけ使う（例: Progress の `loading` / `complete` / `indeterminate`）。

### `aria-*` と `readOnly`

Hono JSX は真偽の値を次のように出す。React とは違い、サーバー側とブラウザ側でも違う。

| 書き方 | Hono のサーバー側 | Hono のブラウザ側 |
|---|---|---|
| `aria-invalid={true}` | `"true"` | `""`（CSS の `[aria-invalid="true"]` に当たらない） |
| `aria-expanded={false}` | `"false"` | 属性なし |
| `readOnly={false}` | `readOnly="false"`（読み取り専用になる） | 属性なし |

そのため、部品が自分で出す値は次のように書く。React 版の HTML は変わらない。

```tsx
aria-expanded={open ? "true" : "false"}        // false にも意味があるもの
aria-invalid={invalid ? "true" : ariaInvalid}  // 付けないのが既定のもの
readOnly={readOnly || undefined}
```

利用側が渡した `aria-*` は、変換せずそのまま通す。Hono のブラウザ側で使う人には、文字列で渡してもらう。
推測: `autoFocus={false}` など、大文字を含む真偽の属性は、Hono のサーバー側で `readOnly` と同じ問題が起きる。

### CSS ファイル

- 各ファイルの先頭に `@layer properties, theme, base, components, utilities;` を書き、中身は `@layer components.hisui { }` に入れる。理由は `styles/index.css` のコメント
- 先頭のコメントに、要素の一覧、`data-*` の値と既定値、状態の見方を書く
- 部品の中だけで使う変数（L3）は `--hs-<data-scope の値>-<役割>`。L1 と L2 は `styles/tokens.css`。色は L2 を使い、L1 と生の値は使わない
- 見た目が同じ部品は、写さずに CSS ファイルを共有する。例: `input.css` を Textarea、PasswordInput、Field でも使う
- 文字を持つ部品は、`styles/part.css` の 2 つの一覧に `data-scope` を足す。足さない部品の条件は、同じファイルのコメントにある
- アイコンは、中身が空のとき（`:empty`）に CSS の `mask` で描く。ハイコントラスト表示で消えないように、`@media (forced-colors: active)` も書く（例: `pagination.css`）

### フォーカスの輪

```css
[data-scope="button"][data-part="root"]:focus-visible {
  outline: 2px solid transparent; /* 影が描かれないハイコントラスト表示のため */
  box-shadow: 0 0 0 2px var(--hs-color-fg-subtle);
}
```

エラーのときは、枠と輪を `--hs-color-danger-border-strong` にする（例: `checkbox.css`）。輪が親に切り取られる場所では `inset` にする（例: `accordion.css`）。

### Field

入力欄を持つ部品は `field-context` の `useFieldControlProps` を通し、`Field.Root` の id、`disabled`、`invalid`、`required` を受け取る。`readOnly` は含まれないので、`FieldContext` から別に読む（例: `password-input.tsx`）。部品に直接渡した値を優先する。Ark UI の部品には `useArkFieldProps` を使う。

### Portal

浮かせて出すものは、Ark UI の Portal ではなく、共通の `../portal` を使う。モーダルの `<dialog>` の外に描くと、後ろに隠れて押せなくなるため。Dialog の中では、自動で Dialog の中の `layer` に描かれる。`modal-stack.ts` は、Toast が一番手前の Dialog を知るためのもの。

### props とイベント

- 部品が状態を持つときは、`open` / `defaultOpen` / `onOpenChange({ open })` の形にする。値を渡すだけで、閉じるのを断ることもできる
- 利用側の `onClick` などを先に呼び、`event.defaultPrevented` なら部品の動作をしない
- 変更のイベントは、素の入力欄をそのまま出す部品が `onChange(event)`、部品が値を持つものが `onXxxChange({ ... })`
- props の型は `ComponentProps<"button">` の形にする。`ref` も受け取れるため。`HTMLAttributes` 系を使っている部品は、あとでまとめて直す
- `variant` は使わず、`emphasis` などの決まった名前にする。例: Tabs の `enclosed` は既定（`subtle`）、`line` は `emphasis="plain"`
- `asChild` は、ボタンを渡す Trigger と CloseTrigger にだけ用意する

### registry

`pnpm build:registry` が、部品のフォルダから目録を作る。入るのは `<name>.tsx`、`<name>.css`、`index.ts` と、そのほかの `.ts`。手で登録するものは無い。

- ほかの部品は `../portal` か `../portal/modal-stack` の形で import する。依存する部品として目録に入る
- `"use client"` は、hooks を使う tsx に自動で付く
- `src/lib/` に新しいファイルや関数を足さない。`lib/` を書き出すのは `hisui init` だけなので、`hisui add` をした利用側には届かず、動かなくなる。共有するものは部品のフォルダに置く（例: `field-context`）

## 浮かせて出す部品（`popup/`）

Popover、Tooltip、HoverCard で共有する。Zag.js で動く部品（Menu など）は、Zag.js が位置を決めるので使わない。

| ファイル | 中身 |
|---|---|
| `popup.css` | 位置（anchor positioning）、開閉のアニメーション、矢印。`popover` 属性の付いた `data-part="content"` に当たる |
| `popup-behavior.ts` | 開閉、フォーカスの復帰、矢印の向き。React と Hono で同じ |
| `popup.tsx` | React の状態。`usePopup` と `usePopupContent` |

- 開いたときに中へフォーカスを移すなら `<dialog popover="auto">`、移さないなら `<div popover="manual">` にする。`<dialog>` なら、最初の操作できる要素へブラウザがフォーカスを移す。`manual` は、Esc と外側のクリックでは閉じない
- 開いたときのフォーカス先は、WebKit だけ `tabindex="-1"` のボタンも対象になる。TagsInput が先頭にあると、入力欄ではなくタグの削除ボタンに移る（未対応）
- 位置の基準は、開閉するボタンの `popovertarget`。`popovertarget` を付けない部品（Tooltip など）では、基準の要素に `data-popup-anchor="<content の id>"` を付ける。このときは、閉じてもフォーカスを動かさない。`manual` と `data-popup-anchor` の組み合わせは、`popup-behavior.ts` を直接呼んで 3 ブラウザで試しただけで、部品としては作っていない
- 最前面に出るので Portal は要らず、書いた場所に描く。`<dialog>` と `<div>` は `<p>` の中に置けない
- 中で Select などを開けるように、content の先頭に `layer` を置き、`PortalContainerContext` に渡す（Dialog と同じ）
- **`showPopover()` を、ブラウザが閉じている途中に呼ばない。** 例外になり、React では画面全体が消える。`focusout` は閉じている途中にも届く
- **`toggle` だけに頼らない。** WebKit は、中のボタンでモーダルの Dialog を開くと、`toggle` を出さずに Popover を閉じる
- 利用側が閉じるのを断ったときは、一度閉じてから開き直す。フォーカスは、中の最初の要素に移る
- Ark UI の Drawer の中で Popover を開くと、Esc で Drawer のほうが閉じる。Zag.js は標準の Popover を知らないため（3 ブラウザで確かめた）。**Drawer を `<dialog>` に替えるまで公開しない。** 替えたら `scenarios/popover.mjs` の「Drawer の中」で確かめる

## Ark UI の部品に CSS を当てる

手本は `menu/`。動きと HTML は Ark UI のままにし、Tailwind のクラスを CSS に移す。

- **`data-scope` と `data-part` の名前は、Ark UI と同じにする。** 名前の一覧は、その部品の `node_modules/@zag-js/<name>/dist/<name>.anatomy.mjs`（`.pnpm/node_modules/` の下）にある。Ark UI に無い要素を足すときは、一覧に無い名前にする
- **見た目のある部品では、`{...props}` の後ろにも `data-scope` と `data-part` を書く。** 別の部品の `asChild` で包まれると、外側の `data-scope` が props で届き、CSS が当たらなくなるため。見た目の無い部品は、`Root: ArkMenu.Root` のようにそのまま出す
- **`asChild` で hisui の部品を渡すと、渡した部品の `data-scope` と `data-part` が残る。** 見た目は渡した部品のものになる。Trigger はこれでよい。Zag.js が `data-part` で要素を探す部品では動かなくなるので、次には渡さない: DatePicker の `Input` と `TableCellTrigger`、TagsInput の `Item` と `ItemPreview`、TreeView の `Item` と `BranchControl`、Splitter の `Panel`、矢印の `Arrow`
- **1 つの `data-part` が、複数の部品に付くことがある。** Menu では、`RadioItemGroup` も `item-group` になり、`CheckboxItem` と `RadioItem` は `item` に `data-type` が付く。React の部品の名前ではなく、出てくる HTML を見て CSS を書く
- 状態は、Ark UI が付ける `data-state`、`data-highlighted`、`data-disabled` などで見る。真偽の値は `[data-disabled]` のように、属性があるかで見る
- 契約の `data-tone`、`data-emphasis`、`data-size` は、この 10 部品では Ark UI が使わないので、そのまま足してよい。`data-align` は Toast が、`data-orientation` は Listbox、ColorPicker、Splitter が使う
- 閉じた一覧などは `hidden` で隠れる。`display` を書いても隠れるように、`part.css` でまとめて `!important` にしてある
- 重なりの順番は content の `z-index` に書く。Ark UI が positioner に写す。`z-50!` は要らない
- 開くアニメーションは `@starting-style` で書く。`hidden` が外れたときに動く。閉じるアニメーションを付けるなら、Ark UI が終わりを待つのは `@keyframes` だけなので、`[data-state="closed"]` に `animation` を書く（推測: Ark UI のコードを読んだ範囲。Menu には付けていない）
- 浮かせて出す面の影は `--hs-shadow-floating`。書体は content に書く。`body` の直下に描かれ、`part.css` の一覧には入れないため
- Select、Combobox、Listbox の項目は、Menu の `item` と見た目がほぼ同じ。写さずに共有する（例: `collapsible.css` と Accordion）

## 動きを素の JS に分ける

手本は `dialog/dialog-behavior.ts` と `popup/popup-behavior.ts`。覚えておくことが無ければ、`tabs/tabs-behavior.ts` のように関数 1 つにする。React にも Hono にも依存させない。

- **値を持たない。** 開いているかどうかは tsx が持つ。操作が来たら `setOpen` で頼み、値が変わったら tsx が `sync` を呼んで DOM に反映する。利用側が値を渡して制御できるのは、このため
- **設定は、呼ぶたびに引数で渡す。** 作るときに渡すと、描き直したあとも古い `modal` や `onOpenChange` を使ってしまう
- **1 つの部品につき 1 回だけ作る。** React は `useState(createDialogBehavior)`、Hono は `signal(createDialogBehavior()).peek()`
- **`sync` は、値が変わったときだけ呼ぶ。** 描き直すたびに呼ぶと、`<form method="dialog">` で閉じてから `close` イベントが届くまでの間に、また開いてしまう
- **後片付けは、要素が DOM から消える前でも後でも動くようにする。** React の `useLayoutEffect` の後片付けは消える前、Hono の effect の後片付けは消えた後に動く。DOM から消えたあとは、ブラウザがフォーカスを戻さないので、戻す先を自分で覚えておく
- **イベントは素の `Event` を受け取る。** React からは `event.nativeEvent` を渡す。`currentTarget` は React の根元の要素になるので使わない
- **JSX のハンドラの中から呼ぶ。** `addEventListener` で付けると、Hono では描き直しのあとに利用側のハンドラより先に動き、`preventDefault` で止められなくなる。React が扱わない `command` イベントだけは `addEventListener` を使う

## Hono 版の書き方

Hono 5.0.3 の `hono/jsx/signal` で書く。手本は `playground/hono/signal/a/`。`b/` は asahi の実験ブランチ用の書き方で、5.0.3 では動かない。

### 置き場所と配り方（決まったこと。まだ作っていない）

- Hono 用の tsx は `src/hono/ui/<name>/<name>.tsx` に置く。CSS と素の JS は `src/components/ui/` のものを使う
- 目録は `registry/hono/<name>.json` に分ける。利用側は `hisui.json` に `"runtime": "hono"` と書いて切り替える。公開中の CLI（0.2.0）には影響しないが、新しい CLI の公開が要る
- ブラウザ側の状態を持たない部品は、React 版の import を hisui のビルド時に書き換えて作り、型検査する。`hono/jsx` には `ComponentProps` などの型が無く、書き換えただけでは型エラーになる
- 移し終わった 37 部品のうち、手で書くのは Accordion、Checkbox、Collapsible、Dialog、AlertDialog、Pagination、PasswordInput の 7 つ。推測: 残りの 30 は書き換えで作れる

### 踏みやすい間違い

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| effect の中ですぐに DOM を触る | 最初は要素がまだ無い。更新のときも、signal を読む順番によっては更新前の DOM を見る | signal を読んでから、DOM の処理だけを `queueMicrotask` に入れる |
| `queueMicrotask` の中で signal を読む | 変化を追わない | 外で読んで、変数に入れる |
| `ref` の関数をその場で書き、後片付けを返す | 描き直すたびに後片付けが動き、開いている Dialog が閉じる | `signal(関数).peek()` に入れて固定する |
| `ref={signal}` | 型エラーも例外も出ないまま、要素が入らない | 関数で受け取る |
| `{open && <p />}` | signal そのものは常に真なので、いつも表示される | `{open.value && <p />}` |
| `onBlur` で、中の要素からフォーカスが外れたことを見る | 親まで伝わらない（React では伝わる） | `onFocusOut` |
| `aria-expanded={真偽の signal}` | `""` か属性なしになる | `computed(() => (open.value ? "true" : "false"))` |
| `let` や、その場で作った関数に値を残す | 描き直すと消える | `signal` か `signal(...).peek()` |
| effect の中で props を読む | props が変わっても動かない | `computed(() => props)` を通して読む |
| `useLayoutEffect` で最初に DOM を触る | 要素がページに入る前に動き、`showModal()` が例外になる | 上の effect と `queueMicrotask` |
| `hydrateRoot` で DOM が引き継がれると思う | 中身を全部描き直すので、入力中の文字やフォーカスが消える | 5.0.3 では避けられない。hono の PR #5619 が扱っている |

値と signal のどちらでも受け取る props は、`read(latest.value.open) ?? openState.value` の形で書く（`playground/hono/signal/props.ts`）。
コンポーネントの外で作った signal は、サーバーの全リクエストで共有される。5.0.3 は、サーバーでの書き込みを無視して警告を出す。

### Zag.js をつなぐ

`playground/hono/signal/zag/use-machine.ts` を使う。注意点はコメントにある。`@zag-js/*` のバージョンは、`@ark-ui/react` の中のものにそろえる。

- `use-machine.ts` は、`@zag-js/vanilla` の公開されていないメソッド `callTrackers` を呼んでいる。`@zag-js/*` を更新するときは、`playground/check/scenarios/zag.mjs` で、`open` を渡して制御する使い方が動くことを確かめる
- 属性は Ark UI と同じものが出るので、React 版の CSS（`menu.css`）がそのまま当たる
- Menu で、3 ブラウザの操作が React 版と同じになった。違いは、項目をマウスで選んだ直後のフォーカスだけ（Chromium と WebKit で、Hono はボタン、React は body。原因は未調査）
- 状態が変わるたびに、`.value` を読んでいる子がすべて描き直される。項目の多い一覧での速さは測っていない
- Dialog の中、フォームの送信、Menu 以外の部品は試していない。Hono 版の Portal もまだ無い

## 確かめ方

1. CI（`.github/workflows/ci.yml`）と同じコマンドを通す。`docs-next` のビルドと、`pnpm build:registry` のあとに差分が出ないことも含む
2. 下のスクリプトで、変更前と変更後を Chromium / Firefox / WebKit で比べる
3. 動きを変えたら、StrictMode でも確かめる。effect が 2 回動くのは開発用のビルドだけ
4. 新しい部品やファイルを足したら、使い捨てのプロジェクトで `hisui add` をして、型検査とビルドを通す

Playwright の WebKit は Safari そのものではない。実機の Safari と読み上げソフトでは、まだ確かめていない。

### スクリプト

`playground/check/` にある。先に `pnpm install` と `pnpm exec playwright install` を実行する。`playground/hono` でも `pnpm install` が要る。

| ファイル | 見るもの |
|---|---|
| `pages.mjs` | 2 つの画面の画素、HTML、フォーカスの輪の違い |
| `attributes.mjs` | 真偽の props が、React と Hono、サーバー側とブラウザ側で同じ属性になるか |
| `operate.mjs` | 2 つの画面で同じ操作をしたときの違い。操作は `scenarios/` に書く |

```bash
# 変更前を取り出す（node_modules は今のものを使う）
git worktree add ../hisui-before main && ln -s "$PWD/node_modules" ../hisui-before/node_modules
cd playground/check

# 属性。部品を CSS に移したら attributes/cases.tsx に足す
node attributes.mjs ../../../hisui-before/src

# React の部品。別々のターミナルで起動しておく。dialog.mjs は 666 件あり、10 分ほどかかる。ほかに popover、tabs、menu
sh react/serve.sh 5451 ../../../hisui-before/src
sh react/serve.sh 5452 ../../src
node operate.mjs scenarios/dialog.mjs http://localhost:5451 http://localhost:5452

# JS なしの Hono と React、signal で書いた Popover と Tabs（samples）と Menu（zag）。playground/hono で pnpm dev を起動しておく
node pages.mjs http://localhost:5340/react http://localhost:5340/hono
node operate.mjs scenarios/zag.mjs http://localhost:5340/signal/samples-react http://localhost:5340/signal/samples
node operate.mjs scenarios/samples.mjs http://localhost:5340/signal/samples-react http://localhost:5340/signal/samples
```

- React の部品を足すときは、`react/pages/<name>.tsx` と `scenarios/<name>.mjs` を作る。変更前と変更後の両方で動くように、名前の変わった props は両方渡す（例: `tabs.tsx`）
- `operate.mjs` が表示するのは、件ごとに最初の違いだけ。受け入れた違いがあると、その後ろの違いは出ない
- `pages.mjs` で React と Hono を比べると、HTML は属性の順番などで「違う」になる。画素の差が 0 ならよい
- `operate.mjs` が「1 つ目の画面で操作できなかった手順」を出したら、手順の間違い。違いが 0 件でも信用しない
- 部品を CSS に移したら、JS なしの Hono で描けるかを見るために `playground/hono/page.tsx` に足す
- `playground/hono/signal/` の型検査: `playground/hono` で `../../node_modules/.bin/tsc -p signal/tsconfig.a.json`。React 用に書いた部品のエラーも出るので、`signal/` で始まる行だけを見る

### 使い捨てのプロジェクトでの `hisui add`

README の `HISUI_REGISTRY` の手順で、手元の registry を読ませる。公開中の CLI でも動くことを、`npx hisui-ui@0.2.0 add <name>` で確かめる。Vite では確かめた。Next ではまだ。

## 手本にするファイル

| 見たいこと | ファイル（`src/components/ui/` から） |
|---|---|
| 属性を出すだけの部品 | `stack/` |
| tone と emphasis の組み合わせ | `button/button.css` |
| 素の入力欄と Field | `checkbox/`、`password-input/` |
| 複数の部品で共有する入力の処理 | `radio-group/`（SegmentGroup と RatingGroup も使う） |
| ブラウザの開閉を、状態に合わせる | `collapsible/`、`accordion/` |
| 標準の要素 + 共通の JS | `dialog/`、`tabs/`（短い例） |
| 浮かせて出す部品 | `popover/`（共通の部分は `popup/`） |
| Ark UI の部品に CSS を当てる | `menu/` |
| 中身が空のときに描くアイコン | `pagination/pagination.css` |
| Hono の signal 版 | `playground/hono/signal/a/`（リポジトリのルートから） |
| Zag.js と signal | `playground/hono/signal/zag/menu.tsx`（同上） |

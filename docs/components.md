# 部品の書き方

hisui の部品を足す・直すときの決まり。React 版と Hono JSX 版の両方に使う。

README とコードのコメントに書いてあることは繰り返さず、場所だけを示す。「推測:」と付けたもの以外は、決まったことか、動かして確かめたこと。

- 使う側から見た仕様（CSS のファイル、属性の値、対応ブラウザ）: [README.md](../README.md)
- 0.2.0 から変わったこと: [migration-0.3.md](migration-0.3.md) / 残っている問題: [known-issues.md](known-issues.md)
- Hono 版の生成と配布: [notes/hisui-hono.md](notes/hisui-hono.md)
- 属性の取り決め: kohaku の[マークアップの契約](https://github.com/ashunar0/kohaku-ui/blob/main/docs/contract.md)

## 3 層に分ける

| 層 | 中身 | 置き場所 | React と Hono |
|---|---|---|---|
| 見た目 | CSS と、HTML の形（要素、`data-*`、`aria-*`） | `src/components/ui/<name>/<name>.css` | CSS は同じファイル。HTML の形は同じにする |
| 動き | フォーカスの復帰、Esc、キーボード操作など | `src/components/ui/<name>/<name>-behavior.ts` | 同じファイル |
| 状態 | 開いているか、選択中の値など | `<name>.tsx` | React は hooks、Hono は signal で別々に書く |

動きを素の JS に分けるのは、複数の部品や React と Hono で共有する分量があるときと、DOM を直接操作するときだけ。PasswordInput のように状態を 1 つ切り替えるだけなら、tsx に書く。

## 部品の作り方を選ぶ

上から順に検討し、当てはまったものにする。

| 作り方 | 選ぶ条件 | 部品 |
|---|---|---|
| 標準の要素だけ | ブラウザの動作と、状態を持つ tsx だけで足りる | Toggle、Steps、Pagination、Accordion など |
| 標準の要素 + 素の JS | 短い JS を足せば、キーボード操作と読み上げを保てる | Dialog、Popover、Tabs、NumberInput、Slider、Carousel など |
| Ark UI（Zag.js） | 文字入力での候補の移動、サブメニュー、日付の計算などがあり、自作すると操作や読み上げの質が落ちる | Combobox、Select、Listbox、Menu、DatePicker、ColorPicker、TagsInput、TreeView、Splitter、Toast |

Command は Dialog と Listbox の組み合わせ。Chart は recharts（React 専用）を使うので、Hono 版を作らない。

- Select は、Firefox が `appearance: base-select` に対応したら見直す
- 見劣りするだけの動作は補わない。基準は README の「対応ブラウザ」にある

## HTML と CSS の書き方

### 属性

- 部品の名前は `data-scope`、中の要素の名前は `data-part`。**`{...props}` より後ろに書く。** `asChild` で別の部品と重なったときも、自分の CSS が当たるようにするため
- 見た目の指定（`data-tone`、`data-emphasis`、`data-size` など）は `{...props}` より前に書く。既定の値は、指定がなければ属性を出さず、CSS の側で決める
- 真偽の `data-*` は、真なら `""`、偽なら `undefined`（属性なし）
- `className` はそのまま渡す。部品では `cn()` を使わない（`init` は `lib/utils.ts` を配らない）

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
- **ほかの部品の CSS に上書きされる CSS は、`@layer components.hisui.shared { }` に入れる。** 先頭に `@layer components.hisui.base, components.hisui.shared;` も書く。`input.css`、`menu.css`、`popup.css`、`spinner.css`、`collapsible.css` の共有の部分がこれに当たる。部品の CSS は、読まれる順番にも詳細度にも関係なく共有の CSS に勝つ
- **共有の CSS に書いた状態の指定は、同じプロパティを部品の CSS に書くと負ける。** 例えば `@media (forced-colors: active)` の色は、部品の側にも書く（例: `button.css` の処理中のくるくる）
- 部品の CSS どうしは同じ層なので、ほかの部品の要素に当てるときは詳細度を上げる（例: `toolbar.css` の Separator、`command.css` の `data-command`）
- 先頭のコメントに、要素の一覧、`data-*` の値と既定値、状態の見方を書く
- 部品の中だけで使う変数（L3）は `--hs-<data-scope の値>-<役割>`。L1 と L2 は `styles/tokens.css`。色は L2 を使い、L1 と生の値は使わない
- 見た目が同じ部品は、写さずに CSS ファイルを共有する。例: 入力欄の枠は `input.css`、候補の一覧は `menu.css`。入力欄とボタンを囲む枠に `input.css` を当てるときは、`data-invalid`、`data-disabled`、`:focus-within` で状態を見る
- ほかの部品を組み合わせた部品は、印の属性を付けて違いだけを上書きする（例: Command の `data-command`）。`data-scope` は元の部品のままにする
- 文字を持つ部品は、`styles/part.css` の一覧に `data-scope` を足す。足さない部品の条件は、同じファイルのコメントにある
- 動きの曲線は、`--hs-ease-out`（Tailwind の `ease-out` と同じ）を使う。CSS の `ease-out` は別の曲線で、途中が遅れて見える。開閉のアニメーション（Menu、Dialog、Popover、Accordion など）は、CSS の `ease-out` を使っている
- style で CSS の変数に数値を渡すときは、文字列にする。Hono JSX は `--x: 1` を `--x: 1px` にする
- アイコンは、中身が空のとき（`:empty`）に CSS の `mask` で描く。ハイコントラスト表示で消えないように、`@media (forced-colors: active)` も書く（例: `pagination.css`）

### ハイコントラスト表示

- 背景色は置き換わるので、`mask` で描くアイコンや、背景色で表す選択中の印は `forced-color-adjust: none` とシステムの色で描く
- 透明な枠は、見える色で描かれる。余白の代わりに使うときは `border-color: Canvas` にする（例: `date-picker.css` の日付のマス）
- `<svg>` の色は置き換わらない。`currentColor` で塗る図は、`@media (forced-colors: active)` で色を決める
- 透明にした入力欄を重ねるときは、`forced-color-adjust: none` を付ける。無いと、文字が見えて下の文字と重なる

### フォーカスの輪

```css
[data-scope="button"][data-part="root"]:focus-visible {
  outline: 2px solid transparent; /* 影が描かれないハイコントラスト表示のため */
  box-shadow: 0 0 0 2px var(--hs-color-fg-subtle);
}
```

エラーのときは、枠と輪を `--hs-color-danger-border-strong` にする（例: `checkbox.css`）。輪が親に切り取られる場所では `inset` にする（例: `accordion.css`）。

### Field

入力欄を持つ部品は `field-context` の `useFieldControlProps` を通し、`Field.Root` の id、`disabled`、`invalid`、`required` を受け取る。`readOnly` は含まれないので、`FieldContext` から別に読む（例: `password-input.tsx`）。部品に直接渡した値を優先する。Ark UI の部品には `useArkFieldProps` を使う。DatePicker は入力欄が 2 つになることがあるので、`date-picker.tsx` の `useFieldProps` で渡す。

- ラベルとエラー文は、フォームの送信用の表示しない入力欄ではなく、実際に操作する要素に結び付ける。`useArkFieldProps` の 2 つ目の引数に、`ids` の中のその要素のキー（`"input"` か `"trigger"`）を渡し、その要素に `useFieldDescribedBy()` を付ける。`ids` で決められない ColorPicker は、`ChannelInput` で id を付けている
- `Field.Label` は、指す先がボタンのときに、フォーカスだけを移す。何もしないと、ラベルを押したときにボタンも押され、Select が開く

値を tsx が持つ入力の部品は、フォームのリセットを `field-context/form-reset.ts` の `onFormReset` で受け、最初の値に戻す。ブラウザが入力欄を戻しても、状態は残るため。戻す先は `defaultValue`、無ければ最初に渡された `value`、それも無ければ空。

HTML の `readonly` は checkbox と radio には効かない。`readOnly` のときは click を `preventDefault` し、`field-context/read-only.ts` の `undoToggle` で戻す（例: `checkbox.tsx`）。

### Portal

浮かせて出すものは、Ark UI の Portal ではなく、共通の `../portal` を使う。モーダルの `<dialog>` の外に描くと、後ろに隠れて押せなくなるため。Dialog の中では、自動で Dialog の中の `layer` に描かれる。`layer` は大きさ 0 の `position: fixed` で、候補の位置の基準を画面にする。content に `overflow: auto` を付けても候補が切り取られないのは、このため。content に `transform` や `filter` があると基準が content に戻るので、開くアニメーションが終わったら `layer-position.ts` で位置を計算し直す。`modal-stack.ts` は、Toast が一番手前の Dialog を知るためのもの。

### props とイベント

- 部品が状態を持つときは、`open` / `defaultOpen` / `onOpenChange({ open })` の形にする。値を渡すだけで、閉じるのを断ることもできる
- 利用側の `onClick` などを先に呼び、`event.defaultPrevented` なら部品の動作をしない
- 変更のイベントは、素の入力欄をそのまま出す部品が `onChange(event)`、部品が値を持つものが `onXxxChange({ ... })`
- props の型は `ComponentProps<"button">` の形にする。`ref` も受け取れるため。Hono 版は React 版の tsx から作るので、`react` の型は `scripts/hono-transform.mjs` が知っているものだけを使う
- `variant` は使わず、`emphasis` などの決まった名前にする。例: Tabs の `enclosed` は既定（`subtle`）、`line` は `emphasis="plain"`
- `asChild` は、ボタンを渡す Trigger と CloseTrigger にだけ用意する

### registry

`pnpm build:registry` が、部品のフォルダから目録を作る。入るのは `<name>.tsx`、`<name>.css`、`index.ts` と、そのほかの `.ts`。手で登録するものは無い。

- ほかの部品は `../portal` か `../portal/modal-stack` の形で import する。依存する部品として目録に入る
- `"use client"` は、hooks を使う tsx に自動で付く
- `src/lib/` に新しいファイルや関数を足さない。`lib/` を書き出すのは `hisui init` だけなので、`hisui add` をした利用側には届かず、動かなくなる。共有するものは部品のフォルダに置く（例: `field-context`）

## 入力とキーボード操作

- **日本語入力の Enter は、`isComposing` と `keyCode === 229` の両方で見る。** Safari は、変換を確定する Enter を `isComposing: false` で出す
- 日本語入力中は値を書き換えない。書き換えると変換が壊れる。Android は数字でも変換中として届くので、確定を待つだけにすると、値がすぐには入らない
- 数値の入力は `type="text"` と `inputmode="decimal"`。`type="number"` は、Chromium ではホイールで値が変わり、Firefox では `1,234` を貼ると空になる
- `<input type="range">` には `tabIndex={0}` を付ける。無いと、WebKit では Tab で止まらず、押してもフォーカスが当たらない。ドラッグの終わりは、`change` ではなく `document` の `pointerup` で見る。途中で値を戻すと、WebKit が `change` を出さないことがある
- 入力欄を離れずにボタンを押させるときは、ボタンの `mousedown` で `preventDefault` する。WebKit は押したボタンにフォーカスを移さないので、`relatedTarget` では見分けられない
- 長押しは `button.click()` を繰り返す。描き直したあとのハンドラが呼ばれるので、古い値から数えない
- 押したボタンが無効になる部品は、`disabled` ではなく `aria-disabled` にする（例: Carousel、Pagination、Steps の端）。`disabled` にするとフォーカスが外れる。押しても、利用側の `onClick` を呼ばない。一覧から項目を削除したときも、残ったボタンにフォーカスを移す（例: FileUpload）
- React の `onBeforeInput` には、Enter も改行として届くことがある。止めるとフォームを送信できなくなる
- Safari は、Tab で入力欄に入ると、`focus` のあとで全体を選択する。選択範囲を決め直すなら `keyup` の Tab で行う

## 浮かせて出す部品（`popup/`）

Popover、Tooltip、HoverCard で共有する。Zag.js で動く部品（Menu など）は、Zag.js が位置を決めるので使わない。

| ファイル | 中身 |
|---|---|
| `popup.css` | 位置（anchor positioning）、開閉のアニメーション、矢印。`popover` 属性の付いた `data-part="content"` に当たる |
| `popup-behavior.ts` | 開閉、フォーカスの復帰、矢印の向き。React と Hono で同じ |
| `hover-behavior.ts` | 乗せる、離れる、時間を待つ動き。Tooltip と HoverCard で使う |
| `popup.tsx` | React の状態。`usePopup`、`usePopupContent`、`useHoverPopup`、`hoverTriggerEvents` |

- 開いたときに中へフォーカスを移すなら `<dialog popover="auto">`、移さないなら `<div popover="manual">` にする。`<dialog>` なら、最初の操作できる要素へブラウザがフォーカスを移す。`manual` は、Esc と外側のクリックでは閉じない
- 開いたときのフォーカス先は、WebKit だけ `tabindex="-1"` のボタンも対象になる。TagsInput の削除ボタンは、フォーカスを受け取ると入力欄に渡す
- 位置の基準は、開閉するボタンの `popovertarget`。`popovertarget` を付けない部品（Tooltip など）では、基準の要素に `data-popup-anchor="<content の id>"` を付ける。このときは、閉じてもフォーカスを動かさない
- **位置の候補（`position-try-fallbacks`）は 5 つまでにする。** Chromium は、8 つ並べると後ろのものを使わなかった。真下と真上の候補は、広い側の高さに収めて、中をスクロールさせる
- 最前面に出るので Portal は要らず、書いた場所に描く。`<dialog>` と `<div>` は `<p>` の中に置けない
- 中で Select などを開けるように、content の先頭に `layer` を置き、`PortalContainerContext` に渡す（Dialog と同じ）
- **`showPopover()` を、ブラウザが閉じている途中に呼ばない。** 例外になり、React では画面全体が消える。`focusout` は閉じている途中にも届く
- **`toggle` だけに頼らない。** WebKit は、中のボタンでモーダルの Dialog を開くと、`toggle` を出さずに Popover を閉じる
- 利用側が閉じるのを断ったときは、一度閉じてから開き直す。フォーカスは、中の最初の要素に移る
- **フォーカスで開くときは、タイマーの中で開く。** Popover は閉じる途中でボタンにフォーカスを戻す。そこで Tooltip が `showPopover()` を呼ぶと例外になる
- **キーボードで操作しているかを `:focus-visible` で判断しない。** WebKit では、押して閉じてフォーカスが戻ったときも真になる。`hover-behavior.ts` は、最後の操作を自分で見ている
- **`hover-behavior.ts` だけは、設定を `update` で渡す。** 待っている間に描き直されるので、イベントのときに渡した設定は古くなる
- Esc を押すと、Tooltip は外側の Dialog も一緒に閉じ、HoverCard はカードだけを閉じる
- **HoverCard の中の Popover と Dialog は、Esc でブラウザが閉じる。** カードが先に `keydown` を `preventDefault` すると閉じられなくなるので、中で開いている間は、カードは何もしない

## Ark UI の部品に CSS を当てる

手本は `menu/`。動きと HTML は Ark UI のままにし、Tailwind のクラスを CSS に移す。

- **`data-scope` と `data-part` の名前は、Ark UI と同じにする。** 名前の一覧は、その部品の `node_modules/@zag-js/<name>/dist/<name>.anatomy.mjs`（`.pnpm/node_modules/` の下）にある。Ark UI に無い要素を足すときは、一覧に無い名前にする
- **見た目のある部品では、`{...props}` の後ろにも `data-scope` と `data-part` を書く。** 別の部品の `asChild` で包まれると、外側の `data-scope` が props で届き、CSS が当たらなくなるため。見た目の無い部品は、`Root: ArkMenu.Root` のようにそのまま出す
- **`asChild` で hisui の部品を渡すと、渡した部品の `data-scope` と `data-part` が残る。** 見た目は渡した部品のものになる。Trigger はこれでよい。Zag.js が `data-part` で要素を探す部品では動かなくなるので、次には渡さない: DatePicker の `Input` と `TableCellTrigger`、TagsInput の `Item` と `ItemPreview`、TreeView の `Item` と `BranchControl`、Splitter の `Panel`、矢印の `Arrow`
- **1 つの `data-part` が、複数の部品に付くことがある。** Menu では、`RadioItemGroup` も `item-group` になり、`CheckboxItem` と `RadioItem` は `item` に `data-type` が付く。React の部品の名前ではなく、出てくる HTML を見て CSS を書く
- 状態は、Ark UI が付ける `data-state`、`data-highlighted`、`data-disabled` などで見る。真偽の値は `[data-disabled]` のように、属性があるかで見る
- 契約の `data-tone`、`data-emphasis`、`data-size` は、Ark UI が使わないので、そのまま足してよい。`data-align` は Toast が、`data-orientation` は Listbox、ColorPicker、Splitter が使う
- 閉じた一覧などは `hidden` で隠れる。`display` を書いても隠れるように、`part.css` でまとめて `!important` にしてある
- 重なりの順番は content の `z-index` に書く。Ark UI が positioner に写す。`z-50!` は要らない
- 開くアニメーションは `@starting-style` で書く。`hidden` が外れたときに動く。閉じるアニメーションを付けるなら、Ark UI が終わりを待つのは `@keyframes` だけなので、`[data-state="closed"]` に `animation` を書く（推測: Ark UI のコードを読んだ範囲。Menu には付けていない）
- 浮かせて出す面の影は `--hs-shadow-floating`。書体は content に書く。`body` の直下に描かれ、`part.css` の一覧には入れないため
- 浮かせて出す面の高さは `max-height: var(--available-height, 100vh)` と `overflow: auto` で画面に収める。`--available-height` は Zag.js が positioner に書く。位置を計算する前は値が無いので、代わりの値が要る
- Toast の `type` は `toast.tsx` の `create` で補う。Zag.js は、`type: undefined` を渡すと例外を投げ、画面全体が消える
- DatePicker の期間の色は、マスではなく `td` の背景に描く。マスとマスの間が切れないようにするため
- ColorPicker の `ChannelContext` は、Ark UI の不具合を避けるためのもの。hex の入力欄からフォーカスが外れると、`format` は変わらずに値だけが RGB になり、例外で画面が消える。5.40.3 でも原因のコードが残っている。直ったら消せる
- `@ark-ui/react` を更新したら、10 部品の `scenarios/` を更新前と比べる。`package.json` の `@zag-js/*` も同じバージョンにそろえ、`scenarios/zag.mjs` で確かめる

## 動きを素の JS に分ける

`dialog-behavior.ts` は Drawer でも使うので、描く先を `data-part="layer"` だけで探す。
外側を閉じるときは、中で開いている Dialog を、先にブラウザの `close()` で閉じる。`close` イベントが中の `onClose` に届き、値と `onOpenChange` に伝わる。この処理と、閉じた面の中の Dialog を外側が開くまで待たせる処理は、`portal/inner-dialogs.ts` にある。

手本は `dialog/dialog-behavior.ts` と `popup/popup-behavior.ts`。覚えておくことが無ければ、`tabs/tabs-behavior.ts` のように関数 1 つにする。React にも Hono にも依存させない。

- **値を持たない。** 開いているかどうかは tsx が持つ。操作が来たら `setOpen` で頼み、値が変わったら tsx が `sync` を呼んで DOM に反映する。利用側が値を渡して制御できるのは、このため
- **設定は、呼ぶたびに引数で渡す。** 作るときに渡すと、描き直したあとも古い `modal` や `onOpenChange` を使ってしまう
- **1 つの部品につき 1 回だけ作る。** React は `useState(createDialogBehavior)`、Hono は `signal(createDialogBehavior()).peek()`
- **`sync` は、値が変わったときと、`setOpen` で頼んだあとだけ呼ぶ。** 利用側が断ると、値は変わらないのに要素だけが閉じていることがある（Esc を続けて 2 回押したときなど）。頼んだ回数を `requests` で数え、値に合わせ直す。描き直すたびに呼ぶと、`<form method="dialog">` で閉じてから `close` イベントが届くまでの間に、また開いてしまう
- **後片付けは、要素が DOM から消える前でも後でも動くようにする。** React の `useLayoutEffect` の後片付けは消える前、Hono の effect の後片付けは消えた後に動く。DOM から消えたあとは、ブラウザがフォーカスを戻さないので、戻す先を自分で覚えておく
- **イベントは素の `Event` を受け取る。** React からは `event.nativeEvent` を渡す。`currentTarget` は React の根元の要素になるので使わない
- **JSX のハンドラの中から呼ぶ。** `addEventListener` で付けると、Hono では描き直しのあとに利用側のハンドラより先に動き、`preventDefault` で止められなくなる。React が扱わない `command` イベントだけは `addEventListener` を使う

## Hono 版の書き方

Hono 5.0.3 の `hono/jsx/signal` で書く。手本は `src/hono/ui/`。

置き場所、部品の分類、生成の仕組みは [notes/hisui-hono.md](notes/hisui-hono.md) にある。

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

作り方は [notes/hono-zag.md](notes/hono-zag.md) にある。`src/hono/ui/zag/` を使い、手本は `listbox/` と `menu/`。

## 確かめ方

1. CI（`.github/workflows/ci.yml`）と同じコマンドを通す。`docs-next` のビルドと、`pnpm build:registry` のあとに差分が出ないことも含む
2. 下のスクリプトで、変更前と変更後を Chromium / Firefox / WebKit で比べる
3. CSS を変えたら、`order.mjs` で、読まれる順番を変えても見た目が同じになることを確かめる
4. 動きを変えたら、StrictMode でも確かめる。effect が 2 回動くのは開発用のビルドだけ
5. 新しい部品やファイルを足したら、使い捨てのプロジェクトで `hisui add` をして、型検査とビルドを通す

### スクリプト

`playground/check/` にある。先に `pnpm install` と `pnpm exec playwright install` を実行する。`playground/hono` でも `pnpm install` が要る。

| ファイル | 見るもの |
|---|---|
| `pages.mjs` | 2 つの画面の画素、HTML、フォーカスの輪の違い。React と Hono では、HTML は属性の順番などで「違う」になる |
| `attributes.mjs` | 真偽の props が、React と Hono、サーバー側とブラウザ側で同じ属性になるか |
| `order.mjs` | CSS が読まれる順番を変えても、全部品の計算後のスタイルと画素が同じになるか。`--before` で、変更前の見た目とも比べる |
| `operate.mjs` | 2 つの画面で同じ操作をしたときの違い。操作は `scenarios/` に書く |

```bash
# 変更前を取り出す（node_modules は今のものを使う）
git worktree add ../hisui-before main && ln -s "$PWD/node_modules" ../hisui-before/node_modules
cd playground/check

# 属性。部品を足したら attributes/cases.tsx と、playground/hono/page.tsx に足す
node attributes.mjs ../../../hisui-before/src

# CSS の順番。ビルドとサーバーの起動も行う
node order.mjs --before=../../../hisui-before/src

# React の部品。別々のターミナルで起動しておく。dialog.mjs は 666 件あり、10 分ほどかかる
sh react/serve.sh 5451 ../../../hisui-before/src
sh react/serve.sh 5452 ../../src
node operate.mjs scenarios/dialog.mjs http://localhost:5451 http://localhost:5452

# JS なしの Hono と React、signal で書いた Popover と Tabs（samples）と Menu、Listbox（zag）。playground/hono で pnpm dev を起動しておく
node pages.mjs http://localhost:5340/react http://localhost:5340/hono
node operate.mjs scenarios/zag.mjs http://localhost:5340/signal/samples-react http://localhost:5340/signal/samples
node operate.mjs scenarios/samples.mjs http://localhost:5340/signal/samples-react http://localhost:5340/signal/samples
```

- React の部品を足すときは、`react/pages/<name>.tsx` と `scenarios/<name>.mjs` を作る。変更前と変更後の両方で動くように、名前の変わった props は両方渡す（例: `tabs.tsx`）
- `operate.mjs` が表示するのは、件ごとに最初の違いだけ。受け入れた違いがあると、その後ろの違いは出ない
- 部品をまたぐシナリオもある。`field-controls` は Field のラベルとエラー文の結び付き、`popup-height` は候補の一覧の高さ、`surface-height` は画面より高い Dialog などと、その中の候補、`shared` は ref の後片付け、`asChild`、リセット、`readOnly` など多くの部品に共通の動きを見る
- Playwright の `click()` は、開くアニメーションの途中の項目を押すと、ページをスクロールさせることがある。スクロールの位置を見るときは、`page.mouse` で座標を押す
- `operate.mjs` が「1 つ目の画面で操作できなかった手順」を出したら、手順の間違いか、部品の不具合。違いが 0 件でも信用しない
- `operate.mjs` は、2 つの画面が同じ例外で落ちても「一致」にする。新しい scenarios を書いたら、`error:` が出ていないことを 1 度見る
- `order.mjs` の画面の一覧は、説明ページのデモと、`react/pages/` の一部。部品の CSS に新しい状態を足したら、一覧にも足す
- `playground/hono/signal/` の型検査: `playground/hono` で `../../node_modules/.bin/tsc -p signal/tsconfig.a.json`。React 用に書いた部品のエラーも出るので、`signal/` で始まる行だけを見る

### 使い捨てのプロジェクトでの `hisui add`

README の `HISUI_REGISTRY` の手順で、手元の registry を読ませる。公開中の CLI でも動くことを、`npx hisui-ui@0.2.0 add <name>` で確かめる。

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
| Hono の signal 版 | `src/hono/ui/`（リポジトリのルートから） |
| Zag.js と signal | `src/hono/ui/listbox/listbox.tsx`、`src/hono/ui/menu/menu.tsx` |

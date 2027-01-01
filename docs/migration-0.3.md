# 0.2.0 から 0.3.0 への移行

0.3.0 では、すべての部品の見た目を Tailwind のクラスから CSS ファイルに移し、多くの部品を Ark UI から Web 標準の要素に替えた。この文書は、利用側で直すことが要る変更を部品ごとにまとめたもの。

## 更新の手順

1. 部品のファイルを編集している場合は、コミットしておく。`hisui add` は上書きする
2. `@ark-ui/react` を 5.40.3 以上に更新する（`add` は、インストール済みのバージョンを更新しないことがある）
3. `npx hisui-ui@0.4.0 add <使っている部品>` を実行する。共通の CSS（`styles/`）も更新される。書き出すのは 0.4.0 の部品なので、[migration-0.4.md](migration-0.4.md) の変更も確認する
4. 型検査を実行し、エラーになった所を下の一覧で確認する
5. 型エラーにならない変更もある。「[型検査では見つからない変更](#型検査では見つからない変更)」を確認する

0.3.0 の部品が必要な場合は、取得元にタグを指定する。0.3.0 の CLI は、指定しないと main から取得する。

```bash
HISUI_REGISTRY=https://raw.githubusercontent.com/ashunar0/hisui/v0.3.0 npx hisui-ui@0.3.0 add button
```

使っている部品は、まとめて更新する。`styles/` だけが新しくなると、0.2.0 の部品の文字の大きさが変わることがある。
`lucide-react` は、hisui の部品では使わなくなった。

### `lib/slot.ts` の更新と、`clsx` / `tailwind-merge`

`add` は `lib/` のファイルを更新しない。`asChild` の新しい動作（下の一覧）を使うには、[`src/lib/slot.ts`](../src/lib/slot.ts) の内容を、手元の `lib/slot.ts` に写す。`hisui init` を再実行しても更新されるが、`hisui.json` も既定値で作り直される。

新しい `lib/slot.ts` は `lib/utils.ts` の `cn` を使わない。`cn` を自分のコードで使っていなければ、`lib/utils.ts` と `clsx`、`tailwind-merge` を削除してよい。`lib/slot.ts` を以前のままにする場合は、3 つとも残す。`hisui` が利用側の `lib/utils.ts` を変更したり削除したりすることはない。

### Hono JSX 版

0.3.0 から、Chart 以外の部品を Hono JSX でも使える。使い方と React 版との違いは、[README の「Hono JSX で使う」](../README.md#hono-jsx-で使う)にある。

- CLI は 0.4.0 を使う。0.2.0 は `hisui.json` の `runtime` を読まず、Hono のプロジェクトにも React 版を書き出す。`npx hisui-ui@0.4.0 init` のように、バージョンを付けて実行する
- 0.2.0 で書き出した React 版が残っているときは、`hisui init --runtime hono` を実行してから、使う部品を `add` し直す。`react`、`react-dom`、`@ark-ui/react` は、ほかで使っていなければ削除してよい
- React のプロジェクトには影響しない。`package.json` に `react` があれば、これまでどおり React 版になる

## 型検査では見つからない変更

- **className での Ark UI の状態の指定。** 標準の要素に替えた部品には、`data-state` や `data-disabled` が付かない。`data-[state=open]:` などは、`open:`、`checked:`、`disabled:`、`aria-*:` に替える
- **`data-scope` と `data-part` を見ている CSS とテスト。** 名前が変わったものがある。HTML を見て合わせる
- **浮かせて出す部品を描く場所。** Dialog、Drawer、Popover、Tooltip、HoverCard は、`body` の直下ではなく、書いた場所に描く。Tooltip のほかは `<p>` の中に置けない。最前面に表示されるので、`z-index` の指定は要らない
- **Dialog、Drawer、Popover、HoverCard の、画面に収まらない中身。** Content の中でスクロールする。Content の枠の外に置いた要素（角からはみ出す閉じるボタンなど）は切り取られるので、Content に `overflow: visible` を付ける。`Popover.Arrow` と `HoverCard.Arrow` を置いた場合は切り取らない
- **Pagination と Steps の「前へ」「次へ」の、端での状態。** `disabled` ではなく `aria-disabled="true"` になり、押したあともフォーカスが残る。押しても、渡した `onClick` は呼ばれない。`:disabled` や `disabled:` を使った CSS は `[aria-disabled="true"]` や `aria-disabled:` に、テストの `toBeDisabled()` は `aria-disabled` 属性の確認に替える。`disabled` を渡した場合は、これまでどおり `disabled` になる
- **Button の `asChild` と、`loading` か `disabled`。** 渡した要素の `onClick` は呼ばれない。`disabled` でも `aria-disabled="true"` が付き、薄くなる
- **Sidebar.Trigger の既定の `aria-label`。** 「サイドバーを開く」「サイドバーを閉じる」から、`Open sidebar` と `Close sidebar` になった。日本語にする場合は、`useSidebar()` の `open` を見て `aria-label` を渡す
- **Sidebar の幅の変数。**  `--sidebar-w` は使えない。`--hs-sidebar-width` に替える
- **`asChild` で渡した要素の `onClick`。** 部品の処理より先に呼ばれる。`event.preventDefault()` を呼ぶと、部品は開閉しない。`lib/slot.ts` を更新した場合の動作
- **`asChild` で重なった `className`。** つなげるだけになり、`tailwind-merge` での整理はしない。`p-2` と `p-4` のように同じ性質のクラスが重なると、どちらが効くかは Tailwind の CSS の順番で決まる。片方だけに書く。`lib/slot.ts` を更新した場合の動作
- **`open` を渡していて、閉じる操作を受け入れなかったとき。** Dialog と Drawer は開いたままになる。`<form method="dialog">` で送信したときも同じ
- **閉じた Dialog や Popover の中にある、`open` が true の Dialog。** 外側が開いたときに表示する
- **フォームのリセット。** `value` を渡していて `defaultValue` が無い NumberInput、Slider、PinInput、Editable は、空ではなく最初に渡した値に戻す

## 多くの部品に共通の変更

Ark UI をやめた部品（下の一覧で「標準の要素」と書いたもの）に共通する。

| 変更 | 対応 |
|---|---|
| `RootProvider` と、`use〇〇` で作った値を渡す使い方が無い | `open` / `value` などの props で制御する |
| `HiddenInput` が無い | 削除する。入力欄は部品が出す |
| `ids` と `translations` が無い | id は Root の `id`、読み上げる文は各要素の `aria-label` などで指定する |
| `asChild` は Trigger と CloseTrigger などのボタンだけ | 見出しなどは `as` か、外側の要素で対応する |
| `Context` に渡る値が少ない | 部品の tsx の `Context` の型を見る |
| `variant` が無い | 部品ごとの `emphasis`、`flushed`、`tone` などに替える |

アイコンは CSS が描く。ItemIndicator などに lucide-react のアイコンを渡していた場合、そのままでも動くが、省略してよい。

見た目の共通の変更:

- フォーカスの輪は、すべての部品で同じ形と色になった
- エラーのときの枠と輪は、`--hs-color-danger-border-strong` になった
- 浮かせて出す面の影は、dark で濃くなった
- ハイコントラスト表示で、アイコンや選択中の印が見えるようになった

## 入力の部品

### Input / Textarea

- `variant="outline"` / `"subtle"` → `emphasis`、`variant="flushed"` → `flushed`
- Textarea の既定の最小の高さが、6rem から 5rem になった

### PasswordInput（標準の要素）

- `variant` → `emphasis` / `flushed`。Root に渡す
- `Context` が無い。表示中かどうかは、Root の `visible` と `onVisibilityChange` で扱う

### Field（標準の要素）

- `Item`、`Context`、`RootProvider` が無い
- `Field.Input`、`Field.Textarea`、`Field.Select` が、単体の Input と同じ `emphasis` / `flushed` / `size` を受け取る。`Field.Select` に、表示する行数の `size` は渡せない
- Select と TagsInput を中に置いたとき、`Field.Root` の `id` は、`HiddenSelect` / `HiddenInput` ではなく `Trigger` / `Input` に付く

### Fieldset（標準の要素）

- `Context`、`RootProvider` が無い

### Checkbox / Switch（標準の要素）

- `checked`、`defaultChecked`、`name`、`value`、`disabled`、`invalid` は、Root ではなく **Control** に渡す
- `onCheckedChange` → Control の `onChange(event)`。値は `event.target.checked` で読む
- Checkbox の `checked="indeterminate"` → Control の `indeterminate`
- 無くした部品: `Indicator`、`Thumb`、`GroupProvider`、`Context`
- `Checkbox.Group` は並べるだけになった。選択中の値は利用側で持つ

### RadioGroup / SegmentGroup（標準の要素）

- `onValueChange({ value })` → `onChange(event)`。値は `event.target.value` で読む
- 無くした部品: RadioGroup の `Indicator`、SegmentGroup の `ItemControl`、両方の `ItemHiddenInput`、`Context`、`ItemContext`
- RadioGroup の `orientation="horizontal"` で、横に並ぶ
- `readOnly` を Root に渡せる。`Field.Root` の `readOnly` も受け取り、選択を変更できなくなる

### RatingGroup（標準の要素）

- `onValueChange({ value })` → `onChange(event)`。値は `Number(event.target.value)` で読む
- `onHoverChange`、`Context`、`ItemContext` が無い
- Control の中身を省略すると、`count` の数だけ星を並べる

### NumberInput（標準の要素）

- 無くした props（Root）: `formatOptions` / `locale` / `allowMouseWheel` / `allowOverflow` / `clampValueOnBlur` / `focusInputOnChange` / `spinOnPress` / `onFocusChange` / `onValueCommit` / `onValueInvalid`
- `inputMode`、`pattern`、`form` は Input に渡す
- 無くした部品: `Scrubber`
- 無くした動作: ドラッグとホイールでの増減、通貨などの書式、Ctrl / Cmd + ↑ ↓ での 0.1 倍の増減
- 全角の数字と桁区切りの `,` を、半角の数字に直す。範囲の外の値は、入力中はエラーにせず、フォーカスが外れたときか Enter で範囲に収める

### PinInput（標準の要素）

- Root の `count`（桁数）が必須になった。Input は 1 つだけ置き、`index` は渡さない
- `value` と `defaultValue` は、配列ではなく文字列。`onValueChange` と `onValueComplete` は `{ value }` を受け取る
- `name`、`required`、`readOnly`、`form`、`autoFocus` は Input に渡す
- 無くした props: `placeholder` / `blurOnComplete` / `autoSubmit` / `selectOnFocus` / `pattern` / `sanitizeValue` / `onValueInvalid`
- 受け付けない文字を含む貼り付けは、その文字だけを除いて入力する。全桁そろっていなくても Enter で送信できるので、Input に `required` を付ける

### Slider（標準の要素）

- 無くした props（Root）: `thumbAlignment` / `thumbSize` / `thumbCollisionBehavior` / `form` / `onFocusChange`
- `getAriaValueText` → Thumb の `aria-valuetext`。`aria-label` と `aria-labelledby` の配列 → それぞれの Thumb に渡す
- `onValueChangeEnd` は、値が変わったときだけ呼ばれる。Shift + 矢印キーの 10 倍の移動は無い（PageUp / PageDown を使う）

### Editable（標準の要素）

- 無くした props（Root）: `autoResize` / `finalFocusEl` / `onFocusOutside` / `onPointerDownOutside` / `onInteractOutside` / `placeholder` のオブジェクト。`form` は Input に渡す
- 入力欄の既定の `aria-label` が無い。Label が無い場合は `aria-label` を付ける
- 確定と取り消しのボタンから Tab で外に移ったときも、編集を終える

### FileUpload（標準の要素）

- `accept` は `"image/*,.pdf"` の形の文字列で渡す
- 無くした props（Root）: `defaultAcceptedFiles` / `validate` / `transformFiles` / `preventDocumentDrop`（常に有効） / `readOnly` / `locale` / `onFileChange`。Dropzone の `disableClick`。ItemGroup と Item の `type`
- `directory` と `capture` → HiddenInput の `webkitdirectory` と `capture`。FileUpload だけは `HiddenInput` を残している
- Dropzone は Tab で止まらない。キーボードで開けるように Trigger を置く
- 1 KB 未満のサイズの単位が、byte から B になった

### Select / Combobox / TagsInput / Listbox（Ark UI）

無くした props と動作は無い。Root に `emphasis` と `flushed` を足した（Listbox を除く）。見た目の変化:

- 角丸が 4px になった。Combobox、TagsInput、Listbox の入力欄の高さが 36px から 40px になった
- Select の未選択の文字とラベルの色、フォーカスの輪が Input と同じになった。マウスで選択したあとも輪が出る
- Listbox の見出しが 11px になった。Combobox の長い候補は省略記号で切れる
- Select の候補の高さは 18rem まで（Combobox と同じ）。超えた分はスクロールする。Content の className で変えられる

### DatePicker / ColorPicker（Ark UI）

無くした props と動作は無い。Field の中で使えるようになった（DatePicker）。見た目の変化:

- DatePicker: 選択できない月と年、押せない矢印、無効な Trigger が薄くなる
- DatePicker: 期間の途中の日に色が付く。`numOfMonths` の数だけ月が並ぶ
- どちらも、画面に収まらない分はスクロールする
- DatePicker: 入力欄で年を 5 桁以上にすると、9999 年に丸めず、確定前の日付に戻す
- ColorPicker: 入力欄と Trigger の角丸が 4px になった。AreaThumb が左上に 8px ずれていたのを直した

## 浮かせて出す部品

### Dialog / AlertDialog（標準の要素）

- `closeOnInteractOutside` / `closeOnEscape` → `closedby`（`any` / `closerequest` / `none`）
- 無くした部品: `Backdrop`、`Positioner`。背面の幕は Content が出すので、削除する
- 無くした props（Root）: `initialFocusEl`（要素に `autoFocus` を付ける） / `finalFocusEl` / `preventScroll` / `trapFocus` / `lazyMount` / `unmountOnExit` など、Ark UI のもの
- `modal={false}` では幕を出さず、背景を操作できる

### Drawer（標準の要素）

- `swipeDirection` の `end` / `start` / `down` / `up` → `placement` の `right` / `left` / `bottom` / `top`。`dir="rtl"` でも左右は入れ替わらない
- `closeOnInteractOutside` / `closeOnEscape` → `closedby`
- 無くした props（Root）: `snapPoints` / `initialFocusEl` / `finalFocusEl`
- 無くした部品: `Backdrop`、`Positioner`、`Grabber`、`GrabberIndicator`
- 無くした動作: スワイプで閉じる操作

### Popover / Tooltip / HoverCard（標準の要素）

- `positioning` は `placement` だけを受け取る。間隔は Content の `--hs-popup-gutter` で変える
- Content の `id` → Root の `id`
- 無くした部品: `Positioner`、`ArrowTip`（`Arrow` だけで描く）
- Popover で無くした props: `modal`（Dialog を使う） / `closeOnInteractOutside` / `closeOnEscape` / `autoFocus` / `initialFocusEl` / `finalFocusEl` / `restoreFocus`。CloseTrigger に、既定の `aria-label="close"` は付かない
- Tooltip で無くした props: `closeOnClick` / `closeOnPointerDown` / `closeOnScroll` / `closeOnEscape` / `interactive` / `aria-label` / `triggerValue`。Content に置けるのは、文字と inline の要素だけ
- HoverCard で無くした props: `triggerValue` / `onInteractOutside` / `onFocusOutside` / `onPointerDownOutside`
- Tooltip と HoverCard の `asChild` を付けない Trigger は、`type="button"` になった。`onOpenChange` の `open: false` は、開いていたときだけ届く

### Menu / Command / Toast（Ark UI）

無くした props と動作は無い。Menu の RadioItem の間隔が 2px になった。Menu の高さは画面に収まる範囲までになり、超えた分はスクロールする（`Menu.Arrow` を置いた場合を除く）。`Toaster` に、読み上げの文を変える `label` と `closeLabel` を足した。`toaster.create` の使い方は変わらない。

Toast で `type` を省略すると、`info` ではなく neutral（アイコンなし、`data-type="neutral"`）になる。`info` のアイコンが要る場合は `type: "info"` を渡す。

`@ark-ui/react` の更新で変わる動作:

- Menu: 項目を選択すると、フォーカスがボタンに戻る。リンクの項目を Enter で開いたときも、メニューが閉じる
- Toast: キーボードで閉じると、フォーカスが元の要素に戻る

## 開閉と移動の部品

### Accordion / Collapsible（標準の要素）

- Item と Root は `<details>`、Trigger は `<summary>` になった。JS が無くても開閉できる
- 無くした props: `lazyMount` / `unmountOnExit`、Accordion の `orientation` / `onFocusChange`。閉じた中身も HTML に残る
- 無くした動作: Accordion の矢印キーでの移動。Tab で移る
- Accordion の `ItemContext` は `expanded` と `disabled`、Collapsible の `Context` は `open` と `setOpen` だけを渡す

### Tabs（標準の要素）

- `variant="enclosed"` → 指定しない（既定）。`variant="line"` → `emphasis="plain"`
- 無くした props（Root）: `loopFocus`（常に端から端へ移る） / `composite` / `deselectable` / `navigate` / `onFocusChange` / `lazyMount` / `unmountOnExit`。各部品の `asChild`
- Content は、中に操作できる要素があっても Tab で止まる
- 選択中のタブが無いか無効なときは、先頭の押せるタブに Tab で止まる
- `value` に空白があると、Trigger と Content の `id` では `_32_` などに置き換わる

### Steps（標準の要素）

- 無くした props（Root）: `isStepValid` / `isStepSkippable` / `onStepInvalid`（`step` と `onStepChange` で制御する）
- 無くした部品: `ItemContext`。`Context` が渡すのは `value`、`count`、`setStep` だけ
- 番号を隠すための `group-data-complete:hidden` は要らない。終わったステップの番号は CSS が隠す
- `role="tab"` などは付かない。今のステップは、Trigger の `aria-current="step"` で表す

### Pagination（標準の要素）

- 渡せる props は `count` / `pageSize` / `siblingCount` / `boundaryCount` / `page` / `defaultPage` / `onPageChange` / `getPageUrl`。`type="link"` は無い。`getPageUrl` を渡すとリンクになる

### Carousel（標準の要素）

- `spacing` → Root の `--hs-carousel-gap`
- 無くした props: Root の `padding` / `snapType` / `allowMouseDrag` / `autoSize` / `inViewThreshold` / `onDragStatusChange` / `onAutoplayStatusChange`、`onPageChange` の `pageSnapPoint`、Item の `snapAlign`、Indicator の `readOnly`
- 無くした部品: `AutoplayIndicator`。アイコンは CSS が描く。差し替える場合は `Context` の `playing` を見る
- 端のページの「前へ」「次へ」は、`disabled` ではなく `aria-disabled="true"` になる。押しても `onClick` は呼ばれない。見えていないスライドは `inert` になる
- 動きを減らす設定では、再生を押すまで自動再生しない

### Sidebar（標準の要素）

- `--sidebar-w` → `--hs-sidebar-width`
- 閉じている間は、中のリンクに Tab で移らない。Trigger に渡した `onClick`、`aria-label`、`children` が使われる

### TreeView / Splitter（Ark UI）

無くした props と動作は無い。`@ark-ui/react` の更新で、Splitter を端までドラッグしたときの大きさが、`onResizeEnd` に届く値と同じになる。TreeView の `NodeCheckboxIndicator` は既定のアイコンを描かない。アイコンの差し替えは `NodeCheckbox` の中身で行う。

## ボタンと表示の部品

### Toggle / ToggleGroup（標準の要素）

- Toggle の `onPressedChange` は、真偽値ではなく `{ pressed }` を受け取る
- `data-state`、`data-pressed` → `aria-pressed`
- ToggleGroup で無くした props: `rovingFocus` / `loopFocus` / `orientation`
- ToggleGroup で無くした動作: 矢印キー、Home、End での移動。1 つだけ選択するときも radio ではなくボタンとして読み上げる

### Clipboard（標準の要素）

- `value` が必須になった。`defaultValue` と `onValueChange` は無い
- コピーできたことは `role="status"` で読み上げる。文は `copiedLabel` で変える。Trigger の名前は変わらない

### QrCode（標準の要素）

- 無くした props: `defaultValue` / `onValueChange` / `pixelSize`（大きさは Frame の CSS で決める）。`Context` も無い
- dark でも白地に黒で描く。保存する PNG と SVG も、透明ではなく白地になる
- 周りの余白が 1 マスから 4 マスになり、同じ大きさの中でコードが少し小さくなる。以前の余白は `encoding={{ border: 1 }}`

### Alert

- `variant` → `tone`
- `role` が自動で付かなくなった（以前は、すべての Alert に `role="alert"`）。最初から画面にある Alert には要らない。操作のあとに表示するものは、すぐに伝える必要があれば `role="alert"` を渡す。急がないものは、`role="status"` を付けた空の要素を先に置き、その中に表示する。テストの `getByRole("alert")` も見直す
- 空の `Alert.Icon` は、`tone` に合った絵柄を表示する。中に svg を入れていれば、それを表示する。幅をそろえるために空で置いていた場合は削除する。`neutral` には絵柄が無く、空の `Alert.Icon` は表示されない
- `Alert.Icon` を省くと、アイコンの幅を空けない。文の左端が、以前より左に寄る
- `emphasis` を受け取る。今は、どの値でも見た目は同じ

### Table

- `variant="outline"` → `emphasis="outline"`、`variant="striped"` → `striped`、`variant="line"` → 指定しない。`emphasis` と `striped` は同時に使える
- 型 `TableVariant` が無い

### List

- `variant="plain"` → `unmarked`、`variant="marker"` → 指定しない

### Toolbar

- `role` が `toolbar` から `group` になった。`aria-label` を付ける
- 縦向きの Toolbar の `Separator` は横線になる

### ScrollArea（標準の要素）

- 無くした部品: `Scrollbar`、`Thumb`、`Corner`、`Context`。ブラウザのスクロールバーを使うので、削除する
- スクロールバーを常に表示する環境では、中身がその分だけ狭くなる

### Progress

- `--progress` → `--hs-progress-percent`
- `Progress.View` を足した。Track と Circle に `role="progressbar"` が付く。Label の `id` は渡せない

### Spinner

- `<svg>` ではなく `<span>` になった。`strokeWidth` などの SVG の props は渡せない。大きさは `width` と `height`、色は `color` で変える

### Breadcrumb

- Separator が `<span>` から `<li>` になった。`List` の直下に置く

### Avatar

- 読み込めなかった画像は取り除かれ、Fallback が表示される
- `Avatar.Fallback` の `name` から表示するのは、単語ごとの頭文字 2 文字ではなく、先頭の 1 文字だけになった。「佐藤 太郎」は「佐太」ではなく「佐」になる。2 文字にする場合は、children で渡す

### Chart

- 無くした props と動作は無い。ツールチップの影が、ほかの浮かせて出す面と同じになった

### そのほか

Badge / Card / Button / IconButton / Actions / Stack / Icon / Heading / Kbd / Separator / Skeleton / AspectRatio / Empty は、props の変更が無い。AspectRatio の比率は、className の `aspect-*` で上書きできる。

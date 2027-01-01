# 0.3.0 から 0.4.0 への移行

0.4.0 では、7 つの部品を追加し、Spinner、Breadcrumb、Table、Field などを変更した。この文書は、追加した部品と、利用側に影響する変更を部品ごとにまとめたもの。

props や部品の削除は無い。型エラーになるのは、Table のセルに `align="left"` や `align="right"` を渡している場合だけ。見た目と読み上げが変わる部品はある。

## 更新の手順

1. 部品のファイルを編集している場合は、コミットしておく。`hisui add` は上書きする
2. `npx hisui-ui@0.4.0 add <使っている部品>` を実行する。共通の CSS（`styles/`）も更新される
3. 型検査を実行する
4. 型エラーにならない変更もある。「[型検査では見つからない変更](#型検査では見つからない変更)」を確認する

`lib/slot.ts` と `@ark-ui/react` は、0.3.0 のままでよい。

0.4.0 の CLI は、GitHub の `v0.4.0` のタグにある部品を書き出す。0.3.0 以前の CLI は main から取得するので、0.3.0 の部品にはならず、main の整理後は動かなくなる。0.3.0 の部品が必要な場合は、取得元にタグを指定する。

```bash
HISUI_REGISTRY=https://raw.githubusercontent.com/ashunar0/hisui/v0.3.0 npx hisui-ui@0.3.0 add button
```

## 追加した部品

| 部品 | 用途 |
|---|---|
| VisuallyHidden | 画面には表示せず、読み上げソフトにだけ伝える文 |
| Link | 文の中や表に置くリンク。`asChild` で、ルーターの Link や `<button>` にも付けられる |
| Tag | 選んだ値を示す札。絞り込みの条件などに使い、外せる |
| DescriptionList | 項目名と値の並び。1 件の内容を表示するときに使う |
| Timeline | 決まった順番で進む段階と、どこまで進んだかの表示。承認の経路などに使う |
| Affix | 入力欄の外に添える単位。`Group` の中で使う |
| Group | 入力欄とボタン、入力欄と単位を横に並べる箱。`attached` で連結できる |

どれも、React 版と Hono 版の両方で使える。

## 型検査では見つからない変更

- **Spinner の読み上げ。** `aria-label="Loading"` から、中に置いた「読み込み中」に変わった。`aria-label` で文を変えている場合は、`label` に替える。テストの `getByLabelText("Loading")` なども見直す
- **Spinner に当てた CSS。** 絵を描く場所が、要素そのものから `::before` に変わった。`bg-*` で色を付けている場合は、四角い背景が付くので、`text-*` に替える。`mask` や `animation` の上書きは、`::before` に当てる
- **Breadcrumb の区切り。** `Item` の間に矢印を表示するようになった。`Separator` を使わずに自分で区切りを付けている場合は、二重になる
- **RadioGroup、Checkbox、TreeView の `NodeCheckbox` の枠。** 濃くなった。`--hs-color-border` を上書きして枠の色を変えている場合は、`--hs-color-border-strong` も上書きする
- **Table の行の見出し。** `Table.Head` に `scope="col"` が付く。行の見出しに使っている場合は、`Table.RowHeader` に替える
- **Table に自分で付けた `data-selected` など。** `Row` の `data-selected` と `data-empty`、セルの `data-numeric`、`data-align`、`data-fit` に見た目が付いた。React 版では、`data-selected={false}` も `data-selected="false"` と出力され、選択中の見た目になる。`selected` に替える
- **Table のセルの揃え。** 中央揃えの要素の中に Table を置いても、セルの文字は左に揃う
- **Field と Fieldset の `aria-describedby`。** 置いてある `HelperText` と `ErrorText` だけを指す。自分の要素に `<入力欄の id>-helper-text` などの id を付けて結び付けている場合は、`HelperText` か `ErrorText` に替える
- **DatePicker のフォームのリセット。** 最初の日付に戻り、`onValueChange` も呼ばれる。これまでは、リセットしても変わらなかった
- **ColorPicker の `onValueChangeEnd`。** 値を変えずに入力欄からフォーカスを外したときは、呼ばれない
- **Pagination の空の `Item`。** 番号を表示する。これまでは空の四角になった

## 入力の部品

### Input

- `icon` を追加した。枠の内側の左にアイコンを表示する。このときだけ、入力欄を `<span>` で囲む
- `numeric` を追加した。金額や数量だけを入れる欄で、右に寄せて数字の幅をそろえる。`Field.Input` でも使える

### Field / Fieldset

- `aria-describedby` は、置いてある `HelperText` と `ErrorText` だけを指す。どちらも置いていなければ、属性が付かない。これまでは、置いていないものの id も指していた。サーバーで描いた HTML では、これまでと同じく両方を指し、ブラウザで動き始めたときに直る
- `HelperText` と `ErrorText` に自分の `id` を渡した場合も、入力欄がその id を指す
- `Field.Label` に `optional` を、`Fieldset.Legend` に `required` と `optional` を追加した。`*` や「任意」の印を表示する。「任意」の文言は `--hs-optional-text` で変えられる

### RadioGroup / Checkbox / TreeView

- 未選択のときの枠を濃くした。RadioGroup、Checkbox、TreeView の `NodeCheckbox` の枠の色が、`--hs-color-border` から、新しいトークン `--hs-color-border-strong` に変わった
- `--hs-color-border` を上書きして枠の色を変えていた場合は、`--hs-color-border-strong` も上書きする。上書きしないと、この 3 つの枠だけ既定の色（`--hs-color-fg-muted`）になる
- Tailwind では、`border-border-strong` などのクラスで使える

### DatePicker

- `DatePicker.RangeSeparator` を追加した。範囲を選ぶときに、2 つの `Input` の間に「〜」を表示する
- フォームをリセットすると、最初の日付に戻る。`value` で制御している場合も、最初に渡した日付で `onValueChange` を呼ぶ

### ColorPicker

- 値を変えずに入力欄からフォーカスを外したとき、`onValueChangeEnd` を呼ばない
- フォームをリセットしても、`FormatSelect` に今の書式を表示する（React 版）

## 開閉と移動の部品

### Breadcrumb

- `Breadcrumb.Separator` を置かなくても、`Item` の間に矢印を描く。`Separator` を置いている所は、これまでと同じ見た目になる
- `Separator` を置かず、自分の CSS で区切りを描いている場合や、`Item` の中に区切りを入れている場合は、二重になる。自分の区切りを削除するか、`Item` の間に `Separator` を置く
- `Breadcrumb.Link` に `asChild` を追加した。ルーターの Link を渡せる

### Pagination

- `tone` を追加した。現在のページの色を選ぶ。指定しなければ、これまでと同じ見た目になる
- `Item` の中身を省くと、番号を表示する。`asChild` のときは、渡した要素の中身のまま

### Tabs

- `noUncheckedIndexedAccess` を有効にしたプロジェクトで、型エラーにならないようにした。Popover、Tooltip、HoverCard、Slider の型エラーは残っている

## ボタンと表示の部品

### Button

- 文字の太さを `--hs-button-font-weight` で変えられる。指定しなければ、これまでと同じ

### Spinner

- 読み上げる文が `aria-label="Loading"` から、中に置いた「読み込み中」に変わった。変更する場合は、`aria-label` ではなく `label` を渡す
- `size` で大きさを指定できる。`className="size-6"` などもこれまでどおり使える
- 絵を描く場所が、要素そのものから `::before` に変わった。色はこれまでどおり `color` で変える
- 隣に「保存中」などの文字があるときは、二重に読み上げないように `aria-hidden="true"` を渡す

### Alert

- `Alert.List` を追加した。`Description` の中に置く箇条書きで、入力エラーの一覧などに使う

### Table

- `Table.Head` と `Table.SortableHead` に `scope="col"` が付く。行の見出しに `Table.Head` を使っている場合は、`Table.RowHeader` に替える
- `Head`、`Cell` などに `numeric`、`align`、`fit` を、`Row` に `selected`、`empty` を追加した。`className="text-right tabular-nums"` などもこれまでどおり使える
- `align` は、`start` / `center` / `end` を受け取る props になった。HTML の古い属性の `align="right"` を渡している場合は、型エラーになるので `align="end"` に替える

### Toast

- サーバーで `toaster.create` を呼んでも、通知がメモリに残らない。ブラウザでの動作は変わらない

## CLI

0.4.0 の CLI で変わること。`init` をやり直す必要は無い。

- `init` と `add` は、部品を main ではなく `v0.4.0` のタグから取得する。CLI は 0.4.0 が最後のバージョン
- `init` が `hisui.json` に書く `$schema` の URL を、`https://raw.githubusercontent.com/ashunar0/hisui/v0.4.0/registry/schema.json` に変えた。これまでの URL にはファイルが無かった。`add` は `$schema` を使わないので、以前の `hisui.json` はそのままでも動く。エディタで入力補完を使う場合は書き換える
- `init` は、`tsconfig.json` の `paths` に alias が無ければ、`package.json` の `imports` の alias（`#/` など）を使う。足りない指定は `imports` に書き足す。これまでは、`paths` に `@/*` を書き足していた
- `init` は、`paths` のうち、パッケージの外（`../`）を指す alias を使わない
- `init` は、`tailwindcss` と `@tailwindcss/vite` を `devDependencies` に入れる。すでに `dependencies` にある場合は移さない。Astro では、これまでどおり `dependencies` に入れる
- `init` と `add` は、`bun.lock` のあるプロジェクトを Bun と判定する。0.3.0 以前の `init` で `hisui.json` に `"packageManager": "npm"` と書かれている場合は、`"bun"` に書き換える

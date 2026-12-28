# 0.3.0 から次のバージョンへの移行

次のバージョンで変わることのうち、利用側に影響するものと、追加した部品をまとめたもの。バージョンの番号は未定。

`npx hisui-ui add <使っている部品>` で更新する。共通の CSS（`styles/`）も一緒に更新される。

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

## 変わること

### Spinner

- 読み上げる文が `aria-label="Loading"` から、中に置いた「読み込み中」に変わった。変更する場合は、`aria-label` ではなく `label` を渡す
- `size` で大きさを指定できる。`className="size-6"` などもこれまでどおり使える
- 絵を描く場所が、要素そのものから `::before` に変わった。`mask` や `animation` を自分の CSS で上書きしている場合は、`::before` に当てる
- 隣に「保存中」などの文字があるときは、二重に読み上げないように `aria-hidden="true"` を渡す

### Breadcrumb

- `Breadcrumb.Separator` を置かなくても、`Item` の間に矢印を描く。`Separator` を置いている所は、これまでと同じ見た目になる
- `Separator` を置かず、自分の CSS で区切りを描いている場合や、`Item` の中に区切りを入れている場合は、二重になる。自分の区切りを削除するか、`Item` の間に `Separator` を置く
- `Breadcrumb.Link` に `asChild` を追加した。ルーターの Link を渡せる

### Alert

- `Alert.List` を追加した。`Description` の中に置く箇条書きで、入力エラーの一覧などに使う

### Table

- `Table.Head` と `Table.SortableHead` に `scope="col"` が付く。行の見出しに `Table.Head` を使っている場合は、`Table.RowHeader` に替える
- `Head`、`Cell` などに `numeric`、`align`、`fit` を、`Row` に `selected`、`empty` を追加した。`className="text-right tabular-nums"` などもこれまでどおり使える
- `align` は、`start` / `center` / `end` を受け取る props になった。HTML の古い属性の `align="right"` を渡している場合は、型エラーになるので `align="end"` に替える
- 中央揃えの要素の中に置いても、セルの文字は左に揃う

### Input

- `icon` を追加した。枠の内側の左にアイコンを表示する。このときだけ、入力欄を `<span>` で囲む
- `numeric` を追加した。金額や数量だけを入れる欄で、右に寄せて数字の幅をそろえる。`Field.Input` でも使える

### Field / Fieldset

- `aria-describedby` は、置いてある `HelperText` と `ErrorText` だけを指す。どちらも置いていなければ、属性が付かない。これまでは、置いていないものの id も指していた。サーバーで描いた HTML では、これまでと同じく両方を指し、ブラウザで動き始めたときに直る
- `HelperText` と `ErrorText` に自分の `id` を渡した場合も、入力欄がその id を指す
- `Field.Label` に `optional` を、`Fieldset.Legend` に `required` と `optional` を追加した。`*` や「任意」の印を表示する

### DatePicker

- `DatePicker.RangeSeparator` を追加した。範囲を選ぶときに、2 つの `Input` の間に「〜」を表示する

### RadioGroup / Checkbox / TreeView

- 未選択のときの枠を濃くした。RadioGroup、Checkbox、TreeView の `NodeCheckbox` の枠の色が、`--hs-color-border` から、新しいトークン `--hs-color-border-strong` に変わった
- `--hs-color-border` を上書きして枠の色を変えていた場合は、`--hs-color-border-strong` も上書きする。上書きしないと、この 3 つの枠だけ既定の色（`--hs-color-fg-muted`）になる

# Listbox、Select、Combobox、TagsInput の移行メモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。

## README の属性の表に足す行

| 部品 | 属性 | 値 |
|---|---|---|
| Select（trigger） | `data-size` | `xs` / `sm` / `md`（既定） / `lg` |
| Select（trigger）、Combobox と TagsInput（control） | `data-emphasis` | `outline`（既定） / `subtle` |
| 同上 | `data-flushed` | 下線だけの形 |

props は Root に渡す。`RootProvider` を使うときは、Trigger か Control に `data-*` 属性を直接書く。

対応ブラウザの表に足すものは無い。

## components.md に反映する内容

- 「いまの状態」の部品数。Ark UI に CSS を当てた部品は、Menu と合わせて 5 つになった
- 候補の見た目は `menu.css`、枠の見た目は `input.css` を共有している。`build-registry.mjs` が CSS だけのフォルダに対応していないので、専用のフォルダは作らず、`input.css` を Textarea と共有しているのと同じ形にした。`hisui add select` をすると `input` と `menu` も入る
- **共有する CSS と同じプロパティを部品の CSS で上書きするときは、詳細度を 1 つ上げる。** import の順番では決まらない。Vite がページごとに CSS を分けたとき、`input.css` が `combobox.css` より後に読まれ、`display` と `padding` が上書きされた（`playground/check` のビルドで起きた）。`[data-part]` をもう 1 つ重ねて直した
- PasswordInput（`padding-right`）と Textarea（`height`）も、`input.css` を同じ詳細度で上書きしている。確かめたビルドでは正しく表示されたが、同じことが起きる可能性がある。未対応
- 入力欄を枠で囲む部品では、枠に `input.css` を当てる。枠には `aria-invalid` も `:disabled` も無いので、`input.css` は `data-invalid`、`data-disabled`、`:focus-within` でも状態を見る
- 「TagsInput が先頭にあると、タグの削除ボタンに移る（未対応）」は対応済み。削除ボタンは、フォーカスを受け取ると入力欄に渡す。WebKit の Popover のほか、Chromium と WebKit の Dialog でも起きていた

## 変更前からある問題（直していない）

- Field の中の TagsInput: `Field.Label` の `for` と `aria-describedby` が、表示されない `HiddenInput` を指す。コードを読んだ範囲では、ラベルのクリックで入力欄に移らず、エラー文も読み上げられない
- Field の中の Select: `aria-describedby` が `HiddenSelect` にだけ付き、`Trigger` には付かない。エラー文が読み上げられない見込み
- Select の「Clearable」のデモは、`Trigger`（button）の中に `ClearTrigger`（button）を置いている。HTML として正しくない
- Select の候補には高さの上限が無い。項目が多いと画面からはみ出す

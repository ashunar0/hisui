# hisui-toast の引き継ぎ（Toast、Command、Chart）

README と `docs/components.md` に移したら、このファイルは消す。

## README に足す内容

文の一覧（「見た目を TSX ではなく CSS に持つ」の段落）に、Toast / Command / Chart を足す。

属性の表:

| 部品 | 属性 | 値（太字が既定） |
|---|---|---|
| Toast（root） | `data-tone` | **neutral** / success / danger / warning / info。`toaster.create` の `type` から自動で付く（`error` は danger、`loading` は neutral） |

対応ブラウザの表に足すものは無い。

## components.md に反映する内容

- 「いまの状態」の部品数。Toast は Ark UI に CSS を当てた部品、Command は Dialog と Listbox の組み合わせ、Chart は recharts に CSS を当てた部品
- **ほかの部品を組み合わせた部品は、印の属性を付けて違いだけを上書きする。** Command は Listbox と Dialog の部品に `data-command` を付ける。`data-scope` は元の部品のまま残るので、元の CSS がそのまま当たる。印の分だけ詳細度が上がり、CSS が読まれる順番が変わっても上書きできる（Button の `data-icon` と同じ考え方）
- **Tailwind の `ease-out` と CSS の `ease-out` は、別の曲線。** Tailwind は `cubic-bezier(0, 0, 0.2, 1)`。CSS のキーワードに置き換えると動きが遅れて見える。Toast では、途中の位置が最大 20px ずれた。移し終わった Menu、Dialog、Popover などは CSS のキーワードを使っている（見た目の差は確かめていない）
- **`operate.mjs` は、2 つの画面が同じ例外で落ちても「一致」にする。** 新しい scenarios を書いたら、`pageerror` が出ていないことを 1 度見る。Toast では、確認用の画面の間違いがこれで隠れていた
- Vite 8.4 は、同じプロジェクトで `vite preview` を 2 つ起動できない。`hisui add` の確認で 2 つ並べるときは、片方を静的ファイルのサーバーで配信する

## 決めたことと理由

- **Toast の使う側の API は変えない。** `type` は Ark UI の名前（`error` など）のままにし、Root が `data-tone` に直す。地と枠は以前と同じ白い面で、色が変わるのはアイコンだけ
- **Toast のアイコンは、`data-type` を見て CSS が描く。** 以前は lucide-react の部品だった
- **Chart の部品の名前は `root` と `tooltip`、`tooltip-label` など。** recharts が描く要素には `data-scope` を付けない
- **Chart の `cursor` の色は、CSS ではなく props で渡す。** CSS に書くと、利用側が `cursor` で渡した色より強くなる
- **Chart のデモの系列の色は、`success-solid` / `info-solid` / `warning-solid` / `danger-solid` にした。** 以前は Tailwind の `emerald-500` などで、dark でも変わらなかった。surface に対するコントラストは、light で 3.20〜4.53、dark で 4.77〜8.40
- Toast と Chart のツールチップの影は `--hs-shadow-floating`。dark で濃くなる。Chart は light でも少し広がる
- Toast の本体と閉じるボタンのフォーカスの輪を、ほかの部品と同じ形にした。以前はブラウザの既定の輪だった

## Drawer を `<dialog>` に替えたあとで確かめること

- Drawer を開いている間、Toast が Drawer の中に描かれ、閉じるボタンを押せること。Drawer が `modalStack` に自分の `layer` を登録していれば、Toast の側は変えなくてよい
- Drawer を閉じたとき、表示中の Toast が `body` に戻ること

## 前からある問題（直していない）

- `toaster.create` に、5 つ以外の `type` か `type: undefined` を渡すと、Zag.js が例外を投げる。`undefined` のときは画面全体が消える。キーごと省けば動く
- `type` を省略すると、Zag.js が `info` にするので、アイコンが付く。説明ページの「省略で neutral（icon 無し）」は事実と違ったので直した。デモの「Neutral」ボタンと、説明の 1 行目の neutral は残っている。アイコンの無い Toast を用意するかは決めていない
- 系列の色は、状態の色の流用。「成功」「エラー」と読まれるおそれがあるので、グラフ専用のトークンを作るかを決める必要がある

## 確かめたこと

- `toast`（84 件）、`command`（48 件）、`chart`（24 件）の操作が、3 ブラウザと StrictMode で変更前と同じ。`dialog.mjs` は、名前が toast で始まる 54 件だけを流し、違いは 0 件
- 画素: Toast は light で 9〜105 画素（アイコンの縁）、dark は影の分だけ違う。Command は 0〜4 画素。Chart はツールチップの影の分だけ違う
- 使い捨ての Vite のプロジェクトで、公開中の CLI（0.2.0）の `add`、型検査、ビルド。Tailwind を外しても、見た目は同じ
- その環境の Ark UI は 5.40.3。Toast を閉じたあと、フォーカスが元のボタンに戻るようになっていた（手元の 5.37.2 では body）。Command と Chart は同じ
- ハイコントラスト表示（Chromium だけ）。Command の選択中の行で、ショートカットの文字が読めなかったので、行の文字と同じ色になるように直した

## 確かめていないこと

- 実機の Safari、読み上げソフト
- Next でのビルド（`docs-next` を除く）
- Toast の `overlap: true`（以前から、重ねて縮める見た目は無い）

## Tailwind のクラスが残っている部品

`cn(` があるのは、作業中の 12 部品だけ: Drawer、Tooltip、HoverCard、NumberInput、Slider、Editable、FileUpload、Carousel、TreeView、Splitter、DatePicker、ColorPicker。全部移し終わったら、`src/lib/utils.ts` の `cn` を使うのは `src/lib/slot.ts` だけになる見込み。

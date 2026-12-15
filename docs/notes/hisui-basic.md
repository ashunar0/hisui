# hisui-basic の引き継ぎ（Toggle、ToggleGroup、Steps、PinInput、QrCode、Sidebar、Clipboard）

README と `docs/components.md` に移したら、このファイルは消す。

## README に足す内容

文の一覧（「見た目を TSX ではなく CSS に持つ」の段落）に、Toggle / ToggleGroup / Steps / PinInput / QrCode / Sidebar / Clipboard を足す。

属性の表:

| 部品 | 属性 | 値（太字が既定） |
|---|---|---|
| Steps | `data-orientation` | **horizontal** / vertical |
| Steps | `data-complete`（indicator と separator。Root が値から決める） | 終わったステップに付く |
| PinInput | `data-complete`（control） / `data-active`（cell） | 全桁が入力されている / 選択範囲に入っているマス |
| Clipboard | `data-copied`（trigger と indicator） | コピーできた。`timeout` のあとで外れる |
| Sidebar | `data-state`（root） | open / closed。開閉を操作したあとだけ付く。無ければ、幅 1024px 以上の画面で開く |

Sidebar の幅は `--hs-sidebar-width`（既定は 16rem）で変える。

対応ブラウザの表: `:has()` の行に Steps を足す。対応していない場合は、終わったステップで番号とチェックが並んで出る。

## components.md に足す注意点

- 部品の分け方の表では PinInput と QrCode を「標準の要素だけ」としていたが、短い JS が要った（PinInput 107 行、QrCode 50 行、Clipboard 46 行）
- **透明にした入力欄を重ねるときは、`forced-color-adjust: none` を付ける。** 無いと、ハイコントラスト表示で文字が見えて、下の文字と重なる
- **`<svg>` の色は、ハイコントラスト表示でも置き換わらない。** 地の色だけが変わるので、`currentColor` で塗る図は `@media (forced-colors: active)` で色を決める
- **`opacity` のアニメーションを付けた要素は、`position: absolute` の要素より手前に来ることがある。** 下の入力欄を押させたいなら `pointer-events: none` を付ける
- Safari は、Tab で入力欄に入ると、`focus` イベントのあとで全体を選択する。選択範囲を決め直すなら `keyup` の Tab で行う
- 日本語入力中（`isComposing`）は値を書き換えない。書き換えると変換が壊れる。Android は数字でも変換中として届くので、確定を待つだけにすると、値がすぐには入らない
- React の `onBeforeInput` には、Enter も改行として届くことがある。止めるとフォームを送信できなくなる（推測: React のコードを読んだ範囲。Enter を通すようにして、3 ブラウザで送信できることを確かめた）

## 決めたことと理由

- **ToggleGroup は、1 つだけ選ぶときも `role="group"` と `aria-pressed`。** 以前は radio だった。もう一度押すと外れ、矢印キーでも移らないので、radio と読むと操作が食い違う。必ず 1 つを選ばせるときは SegmentGroup（素の radio）を使う
- **Steps は `<ol>` と `<button>`。** `aria-current="step"` は、フォーカスが当たる Trigger に付ける。中身は `role="group"` で、名前を Trigger から取る。以前は番号が `aria-hidden` で、番号だけの Steps ではボタンの名前が無かったので、読み上げるようにした
- **PinInput の値は文字列。** マスは `count` の数だけ Control が描く。`name` や `required` は、PasswordInput と同じく Input に渡す
- **PinInput は、文字のあるマスにいる間、その 1 文字を選択しておく。** 入力で置き換わり、Backspace で消える動きを、ブラウザの標準の動作で保てる
- **Clipboard の読み上げは `role="status"`。** ボタンの名前を変える以前の方法は、ソフトによって読まれない。文は `copiedLabel` で変えられる
- **Clipboard は、書き込みに失敗したら「コピーできた」にしない。** 以前は結果を待たずに変えていた
- **Sidebar は、閉じている間 `visibility: hidden` にする。** 以前は、画面の外のリンクに Tab キーで入れた
- **Sidebar の幅の変数を `--hs-sidebar-width` に変えた。** 以前の `--sidebar-w` は `style` で既定値を入れていて、説明にあった `className` での上書きが効いていなかった

## 残っている問題

- QrCode は、dark で明るいコードを暗い地に描く（以前から同じ）。白黒を反転して読めば読めるが、反転に対応しない読み取り機では読めない。dark でも白い地に黒にするかを決める必要がある
- QrCode の PNG は背景が透明（以前から同じ）。暗い背景の上で開くと読めない
- PinInput は、`form.reset()` で空にならない
- PinInput は JS が無いと、入力した文字がマスに出ない
- 変更前の PinInput は、マスに続けてフォーカスすると固まる。`pages.mjs` で変更前と比べるときは、フォーカスの確認を外す

## 確かめていないこと

- 実機の Safari、iOS、Android、読み上げソフト
- SMS の確認コードの自動入力（`autocomplete` の値と、まとめて入力されたときの動きだけを見た）
- Firefox と WebKit での日本語入力（Chromium だけ、変換中のイベントを送って確かめた）

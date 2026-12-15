# Hono 版の配布のメモ

README と `docs/components.md` に移す内容。移したら、このファイルは消す。「Hono に伝える候補」だけは、あさひが使い終わるまで残す。

## README に足す内容

> ### Hono JSX で使う
>
> Hono 5.0.3 以降の `hono/jsx` で使える。ブラウザ側の状態を持つ部品は `hono/jsx/signal` で動く。
>
> ```bash
> npx hisui-ui init --runtime hono
> npx hisui-ui add button dialog
> ```
>
> `package.json` に `hono` があり `react` が無ければ、`--runtime` を付けなくても Hono になる。両方ある場合は React になる。選んだ結果は `hisui.json` に `"runtime": "hono"` と書かれ、`add` と `list` はこれを見る。
>
> - `tsconfig.json` に `"jsx": "react-jsx"` と `"jsxImportSource": "hono/jsx"` が要る
> - まだ Hono 版が無い部品を `add` すると、理由を表示して何も書き出さない。`add --all` は、ある部品だけを追加する
> - 動く部品は、ブラウザで `createRoot` か `hydrateRoot` を使って描画する
> - `open` や `visible` には、値と signal のどちらも渡せる。signal を渡すと、開閉しても利用側は再描画されない

`hisui.json` の表に足す行:

| key | 用途 |
|---|---|
| `runtime` | `hono` と書くと Hono 版を使う。省略すると React |

React 版との違い（Hono 版の説明に書く）:

| 項目 | Hono 版 |
|---|---|
| 入力欄の初期値 | `defaultValue` / `defaultChecked` ではなく、`value` / `checked` を渡す。RadioGroup などの `Root` の `defaultValue` は、React 版と同じ |
| `onChange` | 引数は素の `Event`。テキストの入力欄では、入力するたびに届く |
| `aria-*` | 真偽値は渡せない。`"true"` / `"false"` を渡す（型エラーになる） |
| `style` | 文字列は渡せない。オブジェクトを渡す |
| `Context` の `open` | signal。`open.value` で読む |
| Portal の `container` | ref ではなく、要素か、要素の入った signal |
| 値を制御していて、変更を断ったとき | radio と checkbox は、画面上は選択された見た目のままになる |

リリースのときに伝えること: 公開中の CLI 0.2.0 は `runtime` を読まず、Hono のプロジェクトにも React 版を書き出す。新しい CLI を使ってもらう。

## components.md に足す内容

「置き場所と配り方」を次の内容に替える。`playground/hono/signal/a/` を手本としている箇所は、`src/hono/ui/` に替える。

### ファイルの場所

| 場所 | 中身 | 編集 |
|---|---|---|
| `src/hono/parts.json` | 全部品の分類 | 手で編集する |
| `src/hono/ui/<name>/` | 手で書いた Hono 版。`<name>.tsx` と `index.ts` だけを置く | 手で編集する |
| `src/hono/lib/slot.ts` | Hono 版の Slot | 手で編集する |
| `src/hono/generated/<name>/` | React 版から作った Hono 版 | 編集しない |
| `registry/hono/` | 目録 | 編集しない |

CSS と素の JS は `src/components/ui/<name>/` のものが目録に入る。Hono 用のフォルダには置かない。`pnpm build:registry` が React と Hono の両方を作り、`pnpm check:hono` が型検査をする。

### 部品の分類

`src/hono/parts.json` で、`src/components/ui/` の全フォルダを 3 つに分ける。書き忘れると `pnpm build:registry` が失敗する。

| 分類 | 数 | 中身 |
|---|---|---|
| `generate` | 33 | React 版から作る。使ってよい hooks は `createContext`、`useContext`、`useId` だけ |
| `manual` | 37 | 手で書く。`src/hono/ui/<name>/` を作ると目録に入る |
| `none` | 1 | Chart。理由も書く |

- 手で書いたものは PasswordInput、Dialog、Popover と、共通の `popup/`、`portal/`
- AlertDialog は状態を持たないので、Dialog の Hono 版があれば生成で作れた
- 依存する部品がまだ無い部品は、`generate` でも目録に出ない。今は Avatar（`avatar-image` を待っている）
- Table は、表の部品だけなら生成で作れる。`useTableSort` が `useState` を使うので `manual` にしてある。別のファイルに分ければ `generate` に移せる

### 生成の仕組み

`scripts/hono-transform.mjs` が、TypeScript の構文木で場所を探し、その部分の文字だけを置き換える。import、型の名前、要素の属性名（`htmlFor` など）、`event.currentTarget` の型を直す。

書き換え方を決めていない書き方（ほかの hooks、知らない属性や型）が出てくると、ファイル名と行番号を表示して失敗する。`hono-transform.mjs` に足すか、`manual` に移す。

生成したファイルはコミットする。CLI は GitHub にあるファイルをそのまま取得するため。

### 手で書く部品の作り方

手本は `src/hono/ui/password-input/`（状態が 1 つ）、`dialog/`（素の JS を使う）、`popover/`（`popup/` を使う）。

1. `src/hono/ui/<name>/<name>.tsx` と `index.ts` を作る。`index.ts` は React 版と同じ内容にする
2. ほかの部品は `../portal`、素の JS は `./<name>-behavior`、CSS は `./<name>.css` で import する。利用側では 1 つのフォルダに入るので、React 版と同じ書き方になる
3. `pnpm build:registry` と `pnpm check:hono` を実行する
4. React 版と同じ操作で比べる

```bash
cd playground/check
sh react/serve.sh 5451 ../../src
RUNTIME=hono sh react/serve.sh 5452 ../../src
node operate.mjs scenarios/<name>.mjs http://localhost:5451 http://localhost:5452
```

`RUNTIME=hono` は、`react/pages/` の画面を書き換えずに、部品だけを Hono 版にしてビルドする。まだ無い部品は何も描かないので、それを使う手順は「違う」になる。利用側の signal で制御する使い方は、`playground/hono/signal/demo-signal.tsx` に足し、`scenarios/signal.mjs` で確かめる。

### 共通の関数（`src/hono/ui/hono-jsx/`）

`hono-jsx` は目録の部品として配る。`src/lib/` に置くと、`hisui add` では更新されないため。

| 名前 | 使うとき |
|---|---|
| `ComponentProps<"button">` | props の型。`hono/jsx` には無い |
| `MaybeSignal<T>`、`read()` | 値でも signal でも受け取る props |
| `useControllable(value, 既定値, onChange)` | `open` / `defaultOpen` / `onOpenChange` のような組。signal と、変更する関数を返す |
| `useOnce(create)` | `createDialogBehavior` のように、1 回だけ作るもの |
| `useElementRef(ref, attach)` | 要素を素の JS に渡す ref。利用側の ref にも渡す |
| `afterUpdate(run)` | effect の中で DOM を触るとき |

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

Tooltip と HoverCard で使う `useHoverPopup` は、`popup/popup.tsx` にまだ無い。`hover-behavior.ts` の `update` は描き直すたびに呼ぶ必要があるので、担当者が書く。

### 踏みやすい間違いに足す行

| 間違い | 起きること | 正しい書き方 |
|---|---|---|
| `defaultChecked` / `defaultValue` を要素に渡す | `defaultchecked` という属性になり、初期値にならない | `checked` / `value` |
| `spellcheck={false}` | ブラウザ側で属性が消え、スペルチェックが有効のまま | 文字列の `"false"`。型が合わないので、`password-input.tsx` の書き方にする |
| `htmlFor` を書いたあとに `{...props}` を広げる | 利用側が `for` を渡すと、サーバー側で両方が出て、先に書いたほうが使われる | `for`。`tabindex` なども HTML の名前で書く。`readOnly` だけは、部品の props と同じ名前にそろえる |
| `Omit<JSX.IntrinsicElements["button"], "type">` | 残りの props の型がすべて `any` になる | `ComponentProps<"button">` |
| signal の `disabled` を `disabled \|\| …` で計算する | signal そのものは常に真なので、いつも無効になる | 値だけを受け取る。入力欄の `ComponentProps` は signal を受けない |

## React 版と共有の CSS に直してほしいこと

動かないものは無い。直すと、生成のための書き換えを減らせる。

- `HTMLAttributes<HTMLDivElement>` などを `ComponentProps<"div">` にそろえる。そろったら、`hono-transform.mjs` の `ELEMENT_ATTRIBUTES` と `TAGS` を消せる
- `table.tsx` の `useTableSort` を別のファイルに分ける

## Hono に伝える候補（Hono への投稿はしていない）

5.0.3 で、Chromium で動かして確かめた。「コードを読んだ範囲」と書いたものは動かしていない。

### 不具合と思われるもの

**真偽値の属性が、サーバー側とブラウザ側で違う**

```tsx
<input spellcheck={false} />      // サーバー: spellcheck="false" / ブラウザ: 属性なし（スペルチェックが有効になる）
<i aria-expanded={signal(true)} /> // ブラウザ: aria-expanded=""
<input readOnly={false} />        // サーバー: readOnly="false"（読み取り専用になる） / ブラウザ: 属性なし
```

`readonly={false}` と小文字で書けば、サーバー側でも属性は出ない。`spellcheck` は型が `boolean` なので、文字列の `"false"` は型エラーになる。

**`ref` に signal を渡しても、要素が入らない**

```tsx
const element = signal<HTMLElement | null>(null);
return <b ref={element}>{computed(() => (element.value ? "ある" : "ない"))}</b>; // 「ない」のまま
```

例外も警告も出ない。`ref={(node) => (element.value = node)}` と書く必要がある。

**`hono/jsx` の `JSX` と、JSX の型検査に使われる `JSX` が違う**

`hono/jsx` から import した `JSX.IntrinsicElements` は、属性に signal を渡せる型になっていない。`JSX.Element` も無い。`hono/jsx/jsx-runtime` の `JSX` にはどちらもある。

### signal の仕様で書きにくかった所

**effect が、DOM の更新より先に動く**

```tsx
function Example() {
  const open = signal(false);
  effect(() => {
    console.log(open.value, document.getElementById("e")?.textContent);
  });
  return <p id="e" onClick={() => (open.value = !open.value)}>{open.value ? "開" : "閉"}</p>;
}
// 最初:     false undefined（要素がまだ無い）
// クリック: true "閉"（更新前の DOM）
```

`showModal()` のように、値に合わせて DOM を操作する部品では、毎回 `queueMicrotask` で待ち、後始末で取り消す処理が要る（`afterUpdate`）。DOM の更新後に動く effect があると、この処理が要らなくなる。

**effect の中で props を読んでも、変化を追わない**

```tsx
function Child({ value }: { value: number }) {
  effect(() => console.log("props", value)); // 最初の 1 回だけ
  const current = computed(() => value);
  effect(() => console.log("computed", current.value)); // 変わるたびに動く
  return <i>{value}</i>;
}
```

ドキュメントのコメントには書いてあるが、エラーにならないので気づきにくい。

**`ref` の関数をその場で書くと、描き直すたびに後片付けが動く**

React と同じ動作。ただし React の `useCallback` にあたるものが signal には無い。`signal(関数).peek()` に入れると固定できるが、signal として使わないものを signal に入れることになる。`signal(create())` は描き直すたびに `create()` を呼ぶので、1 回だけ作る関数（`useOnce`）も別に書いた。

**signal かどうかを調べる関数が公開されていない**

値と signal の両方を受け取る props のために、`"peek" in value` で見分けている（`hono-jsx/signal.ts` の `read`）。公開された `isSignal` があれば置き換えられる。

### そのほか

- `hydrateRoot` は `createRoot` と同じ処理で、サーバーで描いた DOM を引き継がない（コードを読んだ範囲）。入力中の文字とフォーカスが消える。PR #5619 が扱っている
- `checked={状態}` で制御していて、`onChange` で状態を変えなかったとき、radio は選択された見た目のままになる。React は元に戻す。3 ブラウザで確かめた
- 要素の属性の型は、どんな名前も `any` で受ける。属性名を間違えてもエラーにならず、`Omit` に渡すとほかの属性の型もすべて `any` になる。`onToggle`、`onCancel`、`onClose`、`onLoad`、`onError` と、svg の要素の型も無い

## 確かめたこと

- 使い捨ての Hono のプロジェクト（Vite、サーバーで描いてブラウザで動かす）: `init`、`add --all`、型検査、ビルド。Chromium / Firefox / WebKit で、配っている全部品を並べた画面が React 版と画素の差 0（JS なし、ブラウザで描いたあとの両方）。操作 27 件の違い 0（ビルドしたものと、開発サーバー）
- Popover: `scenarios/popover.mjs` の 138 件のうち、使う部品がそろっている 96 件は違い 0。残りは、まだ無い Select や Drawer などを使う。StrictMode の指定は、Hono では何もしない
- Dialog と AlertDialog: `scenarios/dialog.mjs` のうち、中に Select などを置かない 207 件。違いは、Toast がまだ無いことによる 18 件だけ。`command` と `closedby` が無いブラウザの再現を含む
- 利用側の signal で制御する使い方: `scenarios/signal.mjs` と `scenarios/samples.mjs` の 48 件で違い 0
- 使い捨ての React のプロジェクト: 公開中の CLI 0.2.0 と新しい CLI で `init` と `add --all` をして、書き出したファイルがすべて同じ。型検査も通る

## 確かめていないこと

- 実機の Safari、読み上げソフト、タッチ操作
- HonoX、Cloudflare Workers、`hono/jsx/dom` を `jsxImportSource` にした構成
- Portal を使う部品がまだ無いので、Hono 版の Portal は型検査だけ。最初に使う部品（Select、Menu など）で、Dialog の中と外の両方を確かめる
- パッケージ（`hisui-ui`）のバージョンは上げていない。説明文とキーワードも React のまま

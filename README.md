# Hisui UI

React component registry。 Web 標準の要素と CSS で組んだ 73 個の primitive を shadcn 方式 (copy-paste) で consumer project に配布する。 候補の移動や日付の計算などが要る 11 個は Ark UI、 Chart は recharts を使う。

- **73 primitive** + 5 foundations (Colors / Typography / Spacing / Shadow / Radius)
- **Next.js (App Router) + Vite** 両対応 (framework 自動判定)
- **Hono JSX 版**: Chart 以外を `hono/jsx` でも使える（[使い方](#hono-jsx-で使う)）
- **`"use client"` 自動付与**: 必要な primitive にのみ注入済 (Server Component でも使える 30 個は plain。 [一覧](#nextjs-の-server-component-で使う))
- 依存も自動 install (pnpm / yarn / npm / bun 自動検出)

> この README は、ソースをコピーする CLI（`hisui-ui`）の説明。CLI は 0.4.0 が最後のバージョンで、今後は npm からインストールするパッケージの [`@hisui-ui/react`](packages/react/README.md) と [`@hisui-ui/hono`](packages/hono/README.md) を更新する。

## Quick start

任意の Next.js または Vite project で:

```bash
# 1. 初期化 (hisui.json + styles + lib/slot)
npx hisui-ui init

# 2. primitive を追加 (registry dep + npm dep 自動解決)
npx hisui-ui add button dialog menu

# 全部入れたい時
npx hisui-ui add --all
```

Vite では、`vite.config.ts` に Tailwind のプラグインと `@/` の設定を足す。元からあるプラグインは残す。

```ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { tsconfigPaths: true }, // "@/" を解決する。Vite 8 以降
});
```

## Commands

### CLI のバージョン

CLI は 0.4.0 が最後のバージョン。今後は、npm のパッケージとして配布する形に変わる。

- 0.4.0 の CLI は、GitHub の `v0.4.0` のタグから primitive を取得する。main が変わっても、`init` と `add` の結果は変わらない
- 0.3.0 以前の CLI は main から取得するので、main の整理後は動かなくなる。`npx hisui-ui@0.4.0 add button` のように、0.4.0 を指定して実行する

以前のバージョンから更新する場合は、先に移行の文書を読む。0.3.0 からは [docs/migration-0.4.md](https://github.com/ashunar0/hisui/blob/v0.4.0/docs/migration-0.4.md)、0.2.0 からは [docs/migration-0.3.md](https://github.com/ashunar0/hisui/blob/v0.4.0/docs/migration-0.3.md) と両方。

### `hisui init`

1. `package.json` から framework (next / vite) を検出
2. `tsconfig.json` の `paths`、`package.json` の `imports` の順に alias を検出（[`imports` を使う場合](#packagejson-の-imports-を使う場合)）。どちらにも無ければ、`paths` に `@/*` を書き足す。Vite のひな形のように `references` で分かれている場合は、`src/` の型検査に使う `tsconfig.app.json` にも足す
3. `hisui.json` を生成
4. `src/lib/slot.ts` を書き出し
5. 共通の CSS を `paths.ui` の下の `styles/` に書き出し、 それを読み込む `@import` を consumer の global css に追加 (`/* hisui-ui:tokens:start */` ... `:end */` で囲む、 idempotent)
6. base deps を install
   - `dependencies`: `@fontsource-variable/wix-madefor-text`
   - `devDependencies`: `tailwindcss`, `@tailwindcss/vite`（Next.js を除く）。すでに `dependencies` にある場合は移さない。Astro では `dependencies` に入れる

#### `package.json` の `imports` を使う場合

`#/` などの alias を `imports` に書いているプロジェクトでは、その alias で書き出す（CLI 0.4.0 以降）。`tsconfig.json` の `paths` は変更しない。`#/` で始まる alias は、TypeScript 6.0 以降が必要。

`imports` は拡張子や `index.ts` を補わないので、`"#/*": "./src/*.ts"` だけでは `#/components/ui/button` を解決できない。足りない指定は `init` が書き足す。

```json
{
  "imports": {
    "#/components/ui/*": "./src/components/ui/*/index.ts",
    "#/*": "./src/*.ts"
  }
}
```

`ui/` の直下に `button.tsx` のようなファイルがすでにある場合は、書き足すとその import が解決できなくなるので、追加する行の表示だけを行う。

### `hisui add <name...>`

1. `registry/<name>.json` を fetch
2. `registryDependencies` を再帰展開 (重複除去)
3. 各 file を fetch + import alias を consumer 設定に書き換えて書き出し
4. 旧形式のファイル (`ui/<name>.tsx`) が残っていれば知らせ、削除するか確認
5. 累積した npm deps を 1 回でまとめて install

primitive は `paths.ui` の下に 1 つずつフォルダで書き出される。import は `@/components/ui/card` のように、フォルダ名までを書く。

```
src/components/ui/
├── card/
│   ├── card.tsx    card.css を import している
│   ├── card.css    CSS で見た目を持つ primitive だけ
│   └── index.ts    card.tsx を再 export
├── dialog/
│   ├── dialog-behavior.ts    開閉やフォーカスの動き。React に依存しない
│   └── ...
└── styles/         共通の CSS（トークンなど）。init が書き出す
```

#### 旧形式 (`ui/<name>.tsx`) からの移行

`ui/card.tsx` と `ui/card/index.ts` の両方があると、`@/components/ui/card` は `ui/card.tsx` に解決され、新しい primitive は使われない。`add` は追加した primitive（依存先を含む）の旧ファイルを見つけると一覧を表示し、削除するか確認する。既定は「削除しない」。CI など対話できない環境では、警告だけを表示して削除しない。

旧ファイルを編集している場合は、変更を `ui/card/card.tsx` に移してから削除する。

## Next.js の Server Component で使う

次の 30 個は、Server Component の中にそのまま書ける。

Actions / Affix / Alert / AspectRatio / Avatar / Badge / Breadcrumb / Button / Card / DescriptionList / Empty / Group / Heading / Icon / IconButton / Input / Kbd / Link / List / Progress / ScrollArea / Separator / Skeleton / Spinner / Stack / Table / Tag / Textarea / Timeline / VisuallyHidden

- ほかの部品は、`"use client"` を書いた自分のファイルの中で使う。Server Component に `Dialog.Root` などを直接書くと、`Element type is invalid` のエラーになる
- `onClick` などの関数を渡すときも、`"use client"` のファイルで使う。Button と IconButton の `loading`、`asChild` と `disabled` の組み合わせも同じ
- `cacheComponents` を有効にした Next.js では、DatePicker を `<Suspense>` で囲む。描くときに今日の日付を読むため、囲まないと `next build` がエラーになる

## Hono JSX で使う

Hono 5.0.3 以降の `hono/jsx` で、Chart 以外の部品を使える。ブラウザ側の状態は `hono/jsx/signal` で動く。CLI は 0.3.0 以降が必要（0.2.0 は、Hono のプロジェクトにも React 版を書き出す）。

```bash
npx hisui-ui init --runtime hono
npx hisui-ui add button dialog
```

`package.json` に `hono` があり `react` が無ければ、`--runtime` を付けなくても Hono 版になる。両方ある場合は React 版になる。結果は `hisui.json` の `runtime` に書かれ、`add` と `list` はこれを見る。

### プロジェクトの設定

`create-hono` の `cloudflare-workers` テンプレートには、ブラウザ用の型と Tailwind の設定が無い。次を足す。

```jsonc
// tsconfig.json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "hono/jsx",
    "lib": ["ESNext", "DOM", "DOM.Iterable"], // 無いと、document などが型エラーになる
    "types": ["vite/client"],                 // 無いと、CSS の import が型エラーになる
    "paths": { "@/*": ["./src/*"] }
  }
}
```

```ts
// vite.config.ts。元からあるプラグインは残す
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { tsconfigPaths: true }, // "@/" を解決する
});
```

### 描画

動く部品は、ブラウザで `createRoot` か `hydrateRoot` を使って描画する。サーバーで描いただけの部品は、見た目は出るが動かない。

```tsx
// src/client.tsx（ブラウザ用の入口）
import { createRoot } from "hono/jsx/dom/client";
import "./index.css";
import { App } from "./app";

createRoot(document.getElementById("root")!).render(<App />);
```

- **部品の CSS は、部品を import したファイルと一緒に読み込まれる。** サーバーで描くだけの部品も、ブラウザ用の入口から import する。しないと、ビルドしたページに CSS が付かない
- Hono 5.0.3 の `hydrateRoot` は、サーバーで描いた中身を作り直す。読み込みの途中で入力した文字とフォーカスは消える

### 状態

`open`、`value`、`page` など、部品が変える props には、値と signal のどちらも渡せる。**signal を勧める。** 変わっても、利用側の部品が再描画されない。

```tsx
import { signal } from "hono/jsx/signal";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

function AddMember() {
  const open = signal(false);
  return (
    <Dialog.Root open={open} onOpenChange={(details) => (open.value = details.open)}>
      <Dialog.Trigger asChild>
        <Button>メンバーを追加</Button>
      </Dialog.Trigger>
      <Dialog.Content>{/* ... */}</Dialog.Content>
    </Dialog.Root>
  );
}
```

- signal を渡せるのは、型に `MaybeSignal` とあるもの。`disabled`、`invalid`、`loading` などは値だけなので、`.value` を読んで渡す
- signal を条件に使うときは `open.value ? … : …` と書く。`open ? … : …` は**型エラーにならず、常に真**になる
- `Context` の children と `useSidebar()` に渡されるのは、signal ではなく値。React 版と同じく `open ? … : …` と書ける

### React 版との違い

| 項目 | Hono 版 |
|---|---|
| 要素の属性名 | HTML の名前で書く（`for`、`tabindex`、`maxlength`、`inputmode`、`autofocus`）。`className`、`readOnly` と、部品が決めている props は React 版と同じ |
| 入力欄の初期値 | `Input` などの要素には、`defaultValue` / `defaultChecked` ではなく `value` / `checked` を渡す。PinInput や RadioGroup などの `Root` の `defaultValue` は同じ |
| `Field.Select` の初期値 | `value` ではなく、`<option selected>` を書く。`value` を渡すと、再描画のたびに選択が戻る |
| `onChange` | 引数は素の `Event`。テキストの入力欄では、入力するたびに届く。値は `(event.currentTarget as HTMLInputElement).value` で読む |
| `onBlur` / `onFocus` | 中の要素の分は届かない。`onFocusOut` / `onFocusIn` を使う |
| `aria-*` | 真偽値は渡せない。`"true"` / `"false"` を渡す |
| `style` | オブジェクトだけを渡せる |
| Portal の `container` | ref ではなく、要素か、要素の入った signal |
| Checkbox の `checked` | 値を渡すと最初の状態、signal を渡すと制御になる |
| 変更を断ったとき（`onChange` で値を変えない） | Radio、Switch と、`checked` に値を渡した Checkbox は、選択された見た目のままになる |
| PinInput の `onSelect` | 文字を選択したときだけ届く。カーソルの移動では届かない |
| Combobox で項目を選んだとき | `onValueChange` が先、`onOpenChange` があと（React 版は逆） |
| Select のフォームでの値 | JS が動く前でも送信される。何も選ばずにリセットすると、空文字が送信される（React 版は項目ごと送信されない） |
| Tooltip の `closeDelay={0}` | すき間なく並んだ隣の Tooltip に移ると、`openDelay` の分だけ待つ |
| DatePicker を外側のクリックで閉じたとき | フォーカスが `Trigger` に戻る |
| `createTreeCollection`、`parseColor`、`parseDate` | `@/components/ui/tree-view`、`color-picker`、`date-picker` から import する |
| Ark UI の `RootProvider`、`lazyMount`、`unmountOnExit` | 無い（`RootProvider` は Listbox と Command だけにある） |

Toast の `toaster.create` は、ブラウザで呼ぶ。サーバーで呼んでも、何も表示されない。

## CSS で見た目を持つ primitive

すべての primitive は、見た目を TSX ではなく CSS に持つ。React 側は `data-scope` / `data-part` / `data-tone` / `data-emphasis` / `data-size` などの属性を出すだけで、CSS がその属性に当たる。属性の取り決めは kohaku の [マークアップの契約](https://github.com/ashunar0/kohaku-ui/blob/main/docs/contract.md) に従う。

`hisui add badge card button` などを実行すると、TSX と一緒に部品の CSS が書き出される。`paths.ui`（既定は `src/components/ui/`）の下にある CSS は次のとおり。

| ファイル | 中身 |
|---|---|
| `styles/index.css` | 入口。レイヤーの順番の宣言と、`tokens.css`・`part.css` の読み込み |
| `styles/tokens.css` | `--hs-*` の custom property。Tailwind がなくても使える |
| `styles/part.css` | 部品の土台（box-sizing と書体） |
| `badge/badge.css` などの部品の CSS | `add` した部品の分だけ書き出される。部品の TSX が import する |
| `styles/tailwind.css` | Tailwind v4 用。`--hs-*` を Tailwind のテーマ（`bg-surface` など）に割り当てる。`dark:`、アニメーション、`scrollbar-soft`、ページの地の色と文字色も定義する |

### 用意している値

Button などは、契約の値をすべて受けて属性に出す。CSS が用意していない値は、既定の見た目で表示される。

| 部品 | 属性 | 用意している値（太字が既定） |
|---|---|---|
| Badge | `data-tone` | **neutral** / accent / success / danger / warning / info（accent の色は仮・あとで決める。今は teal） |
| Badge | `data-emphasis` | solid / **subtle** / outline / surface / plain |
| Badge | `data-size` | xs / sm / **md** / lg |
| Card | `data-emphasis` | **outline** / subtle |
| Card | `data-size` | sm / **md** / lg |
| Card | `data-elevated` / `data-divided` | 付けると有効 |
| Button | `data-tone` | **neutral** / accent / success / danger / warning / info（accent の色は仮・あとで決める。今は teal） |
| Button | `data-emphasis` | **solid** / subtle / outline / surface / ghost / plain（`data-icon` が付いていて emphasis が無いときは ghost） |
| Button | `data-size` | xs / sm / **md** / lg / xl（xl の大きさは仮・あとで決める。今は高さ 56px、アイコンだけのボタンは 48px） |
| Button | `data-icon` / `data-loading` | 付けると有効（処理中のくるくるは CSS が描く。処理中は `aria-disabled` が付くが薄くしない）。`data-indicator` は描かない |
| Actions | `data-align` | **end** / start / between |
| Stack | `data-direction` | **縦** / row |
| Stack | `data-gap` | none 0 / 2xs 2px / xs 4px / sm 8px / **md 16px** / lg 24px / xl 32px / 2xl 48px |
| Stack | `data-align` / `data-justify` / `data-wrap` | 契約の値すべて |
| Group | `data-size` | xs / sm / md / lg（中の入力欄とボタンの高さをそろえる） |
| Group | `data-attached` | 付けると隙間なく連結し、内側の角丸を消す |
| Input | `data-size` | xs / sm / **md** / lg |
| Input | `data-emphasis` | **outline** / subtle |
| Input | `data-flushed` | 付けると下線だけの形になる（`data-emphasis` より優先する） |
| Input / Field の `Input` | `data-numeric` | 付けると右に寄せ、数字の幅をそろえる |
| Field（label） / Fieldset（legend） | `data-optional` | 付けると「任意」の印を表示する。文言は `--hs-optional-text` で変えられる |
| Fieldset（legend） | `data-required` | 付けると `*` の印を表示する（`data-optional` より優先する） |
| Select（trigger） | `data-size` | xs / sm / **md** / lg |
| Select（trigger）、Combobox / TagsInput（control） | `data-emphasis` / `data-flushed` | Input と同じ（`Root` の props で指定する。`RootProvider` を使うときは、trigger か control に属性を直接書く） |
| Textarea / PasswordInput | `data-size` / `data-emphasis` / `data-flushed` | Input と同じ（PasswordInput は `Root` の props で指定し、属性は入力欄に付く） |
| Spinner | `data-size` | xs 12px / sm 14px / **md 16px** / lg 20px / xl 24px。読み上げる文は `label`（既定は「読み込み中」） |
| Icon | `data-size` | xs 12px / sm 14px / md 16px / lg 20px / xl 24px（xl は仮・あとで決める）。指定しなければ置かれた部品が決める（無ければ周りの文字の大きさ） |
| Heading | `data-size` | xs 14px / sm 16px / **md 18px** / lg 20px / xl 24px / 2xl 30px / 3xl 36px / 4xl 48px |
| Separator | `data-orientation` | **horizontal** / vertical |
| Alert | `data-tone` | **neutral** / accent / success / danger / warning / info（accent の色は仮・あとで決める。今は teal）。空の `icon` に、tone に合った絵柄を描く（neutral を除く）。`role` は使う側が付ける |
| Progress | `data-state`（Root が値から決める） | loading / complete / indeterminate |
| Avatar | `data-size` | xs 24px / sm 32px / **md 40px** / lg 48px / xl 64px / 2xl 80px |
| Avatar | `data-shape` | **circle** / rounded / square |
| Table | `data-emphasis` | outline（指定しなければ、枠なしで行の間の線だけ） |
| Table | `data-size` | sm / **md** / lg |
| Table | `data-striped` / `data-sticky-header` / `data-static` | 付けると有効（`data-striped` は 1 行おきに塗る。`data-static` は行の hover の色を消す） |
| Table | `data-numeric` / `data-fit`（head と cell） | 付けると有効（右に寄せて数字の幅をそろえる / 列を中身の幅まで縮める） |
| Table | `data-align`（head と cell） | **start** / center / end |
| Table | `data-selected` / `data-empty`（row） | 付けると有効（選択中の行 / 該当なしの行） |
| Toolbar | `data-orientation` | **horizontal** / vertical |
| List | `data-ordered` / `data-unmarked` | 付けると有効（番号付きにする / 行頭の印を消す） |
| DescriptionList | `data-align`（item） | **baseline** / center |
| Tabs | `data-emphasis` | **subtle** / plain（選択中のタブに下線を引く） |
| Pagination（root） | `data-tone` | **neutral** / accent / success / danger / warning / info（現在のページの色だけが変わる。accent の色は仮・あとで決める。今は teal） |
| Steps | `data-orientation` | **horizontal** / vertical |
| Steps | `data-complete`（indicator と separator。Root が値から決める） | 終わったステップに付く |
| Timeline | `data-state`（item） | **waiting** / done / current / rejected（丸の形と色が変わる。状態は文字でも書く） |
| Slider | `data-orientation` | **horizontal** / vertical（高さは Control に指定する。既定は 10rem） |
| Carousel | `data-orientation` | **horizontal** / vertical（ItemGroup に高さを指定する） |
| PinInput | `data-complete`（control） / `data-active`（cell） | 全桁が入力されている / 選択範囲に入っているマス |
| Clipboard | `data-copied`（trigger と indicator） | コピーできた。`timeout` のあとで外れる |
| Sidebar | `data-state`（root） | open / closed。開閉を操作したあとだけ付く。無ければ、幅 1024px 以上の画面で開く |
| Toast（root） | `data-tone` | **neutral** / success / danger / warning / info。`toaster.create` の `type` から自動で付く（`error` は danger、`loading` と省略したときは neutral） |
| Drawer | `data-placement` | **right** / left / top / bottom（出てくる辺） |
| Popover / Tooltip / HoverCard | `data-placement` | **bottom** / top / left / right。`-start` と `-end` を付けると端をそろえる |

CSS の変数で変えられるもの:

| 部品 | 変数 | 内容 |
|---|---|---|
| Popover / Tooltip / HoverCard | `--hs-popup-gutter` | Trigger との間隔。Content に指定する |
| Button | `--hs-button-font-weight` | 文字の太さ（既定は 500）。すべての Button を変えるときは、global css の `:root` に指定する。`data-icon` の付いた Button には使わない |
| Carousel | `--hs-carousel-gap` | スライドの間隔。Root に指定する |
| Sidebar | `--hs-sidebar-width` | 幅（既定は 16rem） |

状態は、標準の疑似クラスと属性（`:checked`・`:disabled`・`[aria-invalid="true"]`・`[open]` など）で見る。次の部品は Ark UI で動き、状態は Ark UI の `data-state`・`data-highlighted` などで見る: Menu / Listbox / Select / Combobox / TagsInput / TreeView / Splitter / DatePicker / ColorPicker / Toast / Command（Dialog と Listbox の組み合わせ）。

### Field の中の入力部品

`Field.Root` の `id` / `disabled` / `invalid` / `required` / `readOnly` は、`Field.Input` などのほか、Field の中に置いた Checkbox / Switch / RadioGroup / SegmentGroup / RatingGroup / Select / Combobox / TagsInput / NumberInput / PasswordInput / PinInput / Slider / Editable / FileUpload / DatePicker / ColorPicker にも渡る。部品に直接渡した値が優先される。Slider は `required` を、FileUpload は `readOnly` を使わない。

### Dialog の中の候補一覧と Toast

Select / Combobox / Menu などの候補一覧は、Dialog / Drawer / Popover / HoverCard の中では、自動でその中に描かれる。`container` の指定は要らない。Toast は、モーダルの Dialog か Drawer を開いている間、一番手前のものの中に表示される。Dialog / Drawer / Popover / HoverCard を閉じると、中で開いている Dialog も閉じ、`onOpenChange` が呼ばれる（`closedby="none"` でも閉じる）。

### Popover

`Popover.Content` は、書いた場所に `<dialog popover>` として描かれる。最前面に表示されるので、`overflow: hidden` の中でも切り取られない。`<dialog>` は `<p>` の中に置けないので、`<p>` の中では `<div>` などに変える。

背景の操作を止める場合は、Popover ではなく Dialog を使う。

### Drawer

Dialog と同じ `<dialog>` で作っている。出てくる辺は `placement` で指定する。`<p>` の中には置けない。画面に収まらない中身は、Content の中でスクロールする。見出しやボタンを固定する場合は、スクロールさせる要素に `overflow` と `flex: 1` を付ける。

### Tooltip と HoverCard

どちらも、書いた場所に `popover` 属性の付いた要素として描かれ、最前面に表示される。Tooltip の Content は `<span>` なので、`<p>` の中でも使える。中に置けるのは、文字と inline の要素だけ。HoverCard の Content は `<div>` なので、`<p>` の中には置けない。

Content は Trigger の直後の要素になる。親に `space-x-*` や `:last-child` のスタイルがあると、Trigger の余白が変わることがある。その場合は `gap` を使うか、`<span>` などで囲む。

Tooltip はタッチ操作では表示されない。操作に必要な情報は、画面に直接書く。

### 入力の部品

- NumberInput: iPhone の数字のキーボードには「-」が無い場合がある。負の数を入力する欄では、`Input` に `inputMode="text"` を渡す
- Slider: つまみが 2 つのときは、それぞれの `Thumb` に `aria-label` を付ける。付けないと、どちらも同じ名前で読み上げられる
- FileUpload: Dropzone はキーボードで操作できないので、Trigger も置く
- ToggleGroup: 押すと外せる。必ず 1 つを選択させる場合は SegmentGroup を使う

### 読み上げる文

既定の文は英語（Spinner の「読み込み中」を除く）。日本語の画面では、次のように変える。

```tsx
<Toaster label="通知" closeLabel="閉じる" />

<NumberInput.Stepper>
  <NumberInput.IncrementTrigger aria-label="増やす" />
  <NumberInput.DecrementTrigger aria-label="減らす" />
</NumberInput.Stepper>
```

Clipboard は `copiedLabel` で変える。ほかの部品は、ボタンなどの各要素に `aria-label` を渡す。

### Accordion と Collapsible

`<details>` / `<summary>` で作っている。JS が無くても開閉でき、閉じた中身もページ内検索の対象になる。JS が無いときは、次の 2 点が変わる。

- Accordion の `collapsible={false}`（開いている項目をもう一度押しても閉じない）は働かず、閉じられる
- `Context` / `ItemContext` で出し分けた文言やアイコンは、開閉しても変わらない

### Pagination のリンク

`getPageUrl` を渡すと、番号と矢印が `<a href>` になり、JS が無くても移動できる。渡さない場合は `<button>` で、JS が必要。

### ScrollArea のスクロールバー

ブラウザのスクロールバーの太さと色だけを変えている。常に表示される環境では場所を取り、中身がその分（Chrome と Firefox で 11px）狭くなる。

### 対応ブラウザ

対象は、Chrome・Edge・Firefox・Safari（iOS を含む）の最近のバージョンだけ。機能に対応していないブラウザがある場合は、次の基準で決める。

- **使えなくなるものは直す。** 押しても開かない、入力できない、閉じられない、など
- **見劣りするだけなら補わない。** アニメーションが出ない、背面の幕がすぐに消える、など

| 機能 | 使っている部品 | Chrome / Edge | Firefox | Safari | 対応していない場合 |
|---|---|---|---|---|---|
| `<dialog>` | Dialog、Drawer | 37 / 79 | 98 | 15.4 | 使えない |
| `command` / `commandfor` | Dialog、Drawer | 135 | 144 | 26.2 | JS で補うので、開閉できる |
| `closedby` | Dialog、Drawer | 134 | 141 | 27.3 | 外側のクリックで閉じない。閉じるボタンと Esc では閉じる |
| `popover` | Popover、Tooltip、HoverCard | 114 | 125 | 17 | 使えない |
| anchor positioning（`position-area` など） | Popover、Tooltip、HoverCard | 129 | 147 | 26 | Trigger から離れた場所に出る |
| `:has()` | Checkbox、Dialog、Drawer、Switch、RadioGroup、SegmentGroup、RatingGroup、List、Accordion、Collapsible、Tabs、Steps、NumberInput、Slider、Carousel、DatePicker | 105 | 121 | 15.4 | 背面のスクロールが止まらない。無効の項目が薄くならない。SegmentGroup の選択中の項目と、RatingGroup の星の塗りが分からない。List の Indicator と文字の間隔が詰まる。Steps の終わったステップで、番号とチェックが並ぶ。NumberInput のエラーの枠と、Carousel のフォーカスの輪が出ない。DatePicker の期間の途中の日に色が付かない |
| `anchor-scope`（anchor positioning） | SegmentGroup、Tabs | 131 | 147 | 26 | 選択中の背景がスライドせずに切り替わる。Firefox は対応しているバージョンでもスライドしない |
| CSS Nesting | すべての部品の文字組み、入力欄 | 112 | 117 | 16.5 | 書体と文字の大きさが周りと同じになる。入力欄の見た目の一部が付かない（ビルドで変換される場合は影響なし） |
| `<details name>` | Accordion | 120 | 130 | 17.2 | JS が無いとき、複数の項目を同時に開ける。JS があれば 1 つだけ開く |
| `::details-content` | Accordion、Collapsible | 131 | 143 | 18.4 | 開閉のアニメーションが出ない |
| `interpolate-size` | Accordion、Collapsible | 129 | 非対応 | Technology Preview のみ | 開閉のアニメーションが出ない |
| 閉じた `<details>` のページ内検索 | Accordion、Collapsible | 97 | 139 | 26.2 | 閉じた中身が検索で見つからない |
| `scrollbar-width` / `scrollbar-color` | ScrollArea | 121 | 64 | 18.2 / 26.2 | ブラウザの既定のスクロールバーになる |
| `@starting-style` | Dialog、Drawer、Popover、Tooltip、HoverCard、Menu、Select、Combobox、DatePicker、ColorPicker | 117 | 129 | 17.5 | 開くアニメーションが出ない |
| `overlay` | Dialog、Drawer、Popover、Tooltip、HoverCard | 117 | 非対応 | 非対応 | 閉じるアニメーションが出ない |
| `scrollend` イベント | Carousel | 114 | 109 | 26.2 | 指やホイールで送ったときに、今の位置の印が変わらない。ボタンでは移れる |
| `inert` | Carousel | 102 | 112 | 15.5 | 見えていないスライドのリンクに Tab で移る |
| 縦向きの `<input type="range">`（`writing-mode`） | Slider の縦向き | 124 | 120 | 16.5 | 縦に動かせない |

### 読み込み方

`init` が global css に次の `@import` を追加する。パスは `hisui.json` の `css` と `paths.ui` から決まる。

```css
/* hisui-ui:tokens:start */
@import "tailwindcss";
@import "@fontsource-variable/wix-madefor-text";
@import "./components/ui/styles/index.css";
@import "./components/ui/styles/tailwind.css";
/* hisui-ui:tokens:end */
```

部品の CSS は TSX が import するので、部品を追加しても global css の変更は要らない。Tailwind を使わない場合は、`tailwindcss` と `tailwind.css` の行を削除する。

`styles/` と部品のファイルは `add` のたびに上書きされる。トークンの値を変更する場合は、`tokens.css` を編集せず、global css で `--hs-*` を上書きする。

```css
:root,
[data-theme="light"] {
  --hs-color-surface: #fafafa;
}
[data-theme="dark"] {
  --hs-color-surface: #18181b;
}
```

dark の値も必ず一緒に書く。レイヤーの外の `:root` は hisui の dark の値より優先されるので、light だけを書くと dark でも同じ色になる。

### レイヤーの順番

hisui の CSS は、すべて `components.hisui` レイヤーに入っている。優先順位は低いほうから次のとおり。

1. Tailwind の `--tw-*` の初期値（`properties`）と preflight（`base`）
2. hisui（`components.hisui`）
3. 利用側が `@layer components` に書いた CSS
4. Tailwind の utilities（`className="p-0"` などで上書きできる）
5. レイヤーの外に書いた CSS

各 CSS の先頭で Tailwind v4 と同じ `@layer properties, theme, base, components, utilities;` を宣言しているので、部品の CSS と global css のどちらが先に読み込まれても、この順番は変わらない。`components.hisui` の中も、共有の CSS（`input.css` など）を弱いレイヤーに分けているので、ページごとに CSS が分割されても見た目は変わらない。`@import` に `layer(components)` を付ける必要はない。

### 書体

部品は書体・文字サイズ・行間を自分で持ち、ページの `body` の指定に頼らない。書体は Wix Madefor Text を使う。書体のファイルは global css の `@import "@fontsource-variable/wix-madefor-text";` で読み込む。

### ダークテーマ

`data-theme="dark"` を付けた要素の中が dark になる。`<html>` に付ければページ全体、任意の要素に付ければその範囲だけが dark になる。dark の中で `data-theme="light"` を付けると、その中は light に戻る。

Tailwind の `dark:` も `data-theme="dark"` で切り替わる。next-themes を使う場合は、`<ThemeProvider attribute="data-theme">` を指定する。

### 旧 token block からの移行

以前の `init` は、トークンの定義をすべて global css に書き込んでいた。移行するには、`/* hisui-ui:tokens:start */` から `:end */` までを上の `@import` に置き換え、次の 2 点を変更する。

- dark の切り替えを `class="dark"` から `data-theme="dark"` に変える
- `--color-*` を上書きしている CSS は、`--hs-color-*` の上書きに変える

global css に `styles/` の `@import` が無い場合、`hisui add` は追加する行を表示する。`hisui init` を再実行しても置き換えられるが、`hisui.json` も既定値で作り直される。

## `hisui.json`

`init` で生成される consumer 側 config:

```json
{
  "$schema": "https://raw.githubusercontent.com/ashunar0/hisui/v0.4.0/registry/schema.json",
  "framework": "next",
  "css": "src/app/globals.css",
  "aliases": {
    "ui": "@/components/ui",
    "lib": "@/lib"
  },
  "paths": {
    "ui": "src/components/ui",
    "lib": "src/lib"
  },
  "packageManager": "pnpm"
}
```

| key | 用途 |
|---|---|
| `framework` | `next` \| `vite` (auto-detected) |
| `runtime` | `hono` なら Hono 版を使う。省略すると React 版 |
| `css` | `@import` を追加する global css の path |
| `aliases.ui` / `aliases.lib` | 生成 file 内の import に使う alias |
| `paths.ui` / `paths.lib` | file 配置先の filesystem path。共通の CSS は `paths.ui` の下の `styles/` に入る |
| `packageManager` | install 時に使う pm |

手動編集して別 alias / 別 path に変えても OK。

## 環境変数

- `HISUI_REGISTRY` — registry base URL を上書き (default: `https://raw.githubusercontent.com/ashunar0/hisui/v0.4.0`)。 ローカルの変更を試すときは、hisui のフォルダで `python3 -m http.server 8080` などで HTTP サーバを起動し、`HISUI_REGISTRY=http://localhost:8080` を指定する（`file://` は使えない）

## Available primitives

全 73 個。 各 primitive の demo / props は dev で `pnpm dev` → `/docs` で確認できる。

<details>
<summary>List (alphabetical)</summary>

Accordion / Actions / Affix / Alert / AlertDialog / AspectRatio / Avatar / Badge / Breadcrumb / Button / Card / Carousel / Chart / Checkbox / Clipboard / Collapsible / ColorPicker / Combobox / Command / DatePicker / DescriptionList / Dialog / Drawer / Editable / Empty / Field / Fieldset / FileUpload / Group / Heading / HoverCard / Icon / IconButton / Input / Kbd / Link / List / Listbox / Menu / NumberInput / Pagination / PasswordInput / PinInput / Popover / Progress / QrCode / RadioGroup / RatingGroup / ScrollArea / SegmentGroup / Select / Separator / Sidebar / Skeleton / Slider / Spinner / Splitter / Stack / Steps / Switch / Table / Tabs / Tag / TagsInput / Textarea / Timeline / Toast / Toggle / ToggleGroup / Toolbar / Tooltip / TreeView / VisuallyHidden

</details>

## ドキュメントサイト

npm のパッケージ（`@hisui-ui/hono`・`@hisui-ui/react`）のコンポーネントの一覧と、全コンポーネントの詳細ページ。Node.js 20.19 以上が必要。

| コマンド | 内容 |
|---|---|
| `pnpm dev:site` | パッケージをビルドして、開発サーバーを起動する |
| `pnpm build:site` | パッケージのビルド、型チェック、サイトのビルド。出力は `site/dist` |
| `pnpm preview:site` | ビルドしたサイトを表示する |
| `pnpm check:site` | 型チェックだけ。先に `pnpm build:packages` が必要 |

- 画面はすべて `@hisui-ui/hono` で作り、ブラウザだけで描画する。配信するときは、存在しないパスで `index.html` を返す設定が必要
- コンポーネントを追加したら、`site/src/lib/catalog.ts` の分類、`site/src/components/screens/home/samples/` の見本、詳細ページの 3 つを追加する。忘れると型エラーになる
- 詳細ページは `site/src/components/screens/<名前>/` に作り、`site/src/routes/index.tsx` に追加する。見本は `samples/<見本の名前>.hono.tsx` と `.react.tsx` に書き、`index.tsx` の `sample("<見本の名前>", …)` で表示する。Hono の見本は、表示とコードの両方に同じファイルを使う。React の見本は、コードの表示と型チェックだけに使う
- 見本の余白や大きさは、Tailwind CSS のクラスで指定する（`style` は使わない）。React の見本は画面に表示しないので、Hono の見本と同じクラスにする
- 見本のアイコンは、React では `lucide-react`、Hono では `@/icons`（`site/src/components/shared/icons/`）から import する
- props の表は、名前と signal を渡せるかどうかを、Hono 版の型と照合する。デフォルト値と説明は照合しないので、変更した場合は表も修正する

## Repository layout

```
hisui/
├── bin/hisui.mjs              CLI (Node 標準 API のみ)
├── registry/                  shadcn-compatible manifest (機械生成)
│   ├── index.json             全 primitive 一覧
│   ├── init.json              base files manifest
│   ├── schema.json            hisui.json の JSON Schema (手書き)
│   └── <name>.json            各 primitive の manifest
├── site/                      `@hisui-ui/hono`・`@hisui-ui/react` のドキュメントサイト
├── playground/hono/           Hono JSX で同じ部品を表示する確認用のページ (配布の対象外)
├── playground/check/          変更前後や React と Hono の違いを比べるスクリプト (配布の対象外)
├── docs/components.md         部品の書き方、確かめ方
├── docs/components-hono.md    Hono 版の書き方、確かめ方
├── docs/hono-feedback.md      Hono の JSX と signal で困ったこと
├── docs/migration-0.3.md      0.2.0 から 0.3.0 への移行
├── docs/migration-0.4.md      0.3.0 から 0.4.0 への移行
├── scripts/
│   ├── build-registry.mjs     registry JSON 生成
│   └── inject-use-client.mjs  必要 primitive に "use client" 注入
└── src/
    ├── hono/                  Hono 版。ui/ は手書き、generated/ は React 版から生成
    ├── lib/slot.ts            asChild で子の要素に props を渡す (init が配る)。utils.ts は画面の例だけが使う
    ├── index.css              consumer の global css に入る @import
    └── components/ui/
        ├── <name>/            全 73 primitive (source of truth)。<name>.tsx + index.ts、あれば <name>.css と、React に依存しない動きの .ts
        └── styles/            共通の CSS (tokens / part / tailwind)
```

## License

MIT

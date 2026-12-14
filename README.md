# Hisui UI

React component registry。 Ark UI + Tailwind v4 で組んだ 63 個の primitive を shadcn 方式 (copy-paste) で consumer project に配布する。

- **63 primitive** + 5 foundations (Colors / Typography / Spacing / Shadow / Radius)
- **Next.js (App Router) + Vite** 両対応 (framework 自動判定)
- **`"use client"` 自動付与**: 必要な primitive にのみ注入済 (server-safe 18 個は plain)
- 依存も自動 install (pnpm / yarn / npm / bun 自動検出)

## Quick start

任意の Next.js または Vite project で:

```bash
# 1. 初期化 (hisui.json + tokens + lib/utils + lib/slot)
npx hisui-ui init

# 2. primitive を追加 (registry dep + npm dep 自動解決)
npx hisui-ui add button dialog menu

# 全部入れたい時
npx hisui-ui add --all
```

## Commands

### `hisui init`

1. `package.json` から framework (next / vite) を検出
2. `tsconfig.json` の `paths` から alias を検出 (default `@/*`)
3. `hisui.json` を生成
4. `src/lib/utils.ts`, `src/lib/slot.ts` を書き出し
5. token block 255 行を consumer の global css に append (`/* hisui-ui:tokens:start */` ... `:end */` で囲む、 idempotent)
6. base deps を install (`tailwindcss`, `@tailwindcss/vite`, `clsx`, `tailwind-merge`, `@fontsource-variable/wix-madefor-text`)

### `hisui add <name...>`

1. `registry/<name>.json` を fetch
2. `registryDependencies` を再帰展開 (重複除去)
3. 各 file を fetch + import alias を consumer 設定に書き換えて書き出し
4. 累積した npm deps を 1 回でまとめて install

## CSS で見た目を持つ primitive

Badge / Card / Button（IconButton）/ Actions / Stack / Icon は、見た目を TSX ではなく CSS に持つ。React 側は `data-scope` / `data-part` / `data-tone` / `data-emphasis` / `data-size` などの属性を出すだけで、CSS がその属性に当たる。属性の取り決めは kohaku の [マークアップの契約](https://github.com/ashunar0/kohaku-ui/blob/main/docs/contract.md) に従う。

`hisui add badge card button` などを実行すると、TSX と一緒に次の CSS が `src/styles/` に書き出される。

| ファイル | 中身 |
|---|---|
| `index.css` | 入口。レイヤーの順番（`hisui.reset` / `hisui.base` / `hisui`）の宣言と、`tokens.css`・`part.css` の読み込み |
| `tokens.css` | `--hs-*` の custom property。Tailwind がなくても使える |
| `components/part.css` | 部品の土台（box-sizing と書体） |
| `components/badge.css` などの部品の CSS | `add` した部品の分だけ書き出される |
| `tailwind.css` | `--hs-*` を Tailwind のテーマ（`bg-surface` など）に流す `@theme inline` |

### 用意している値

React 側は契約の値をすべて受けて属性に出す。CSS が用意していない値は、既定の見た目で表示される。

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
| Icon | `data-size` | xs 12px / sm 14px / md 16px / lg 20px / xl 24px（xl は仮・あとで決める）。指定しなければ置かれた部品が決める（無ければ周りの文字の大きさ） |

### 読み込み方

Tailwind v4 と一緒に使うときは、global css で `layer(components)` を付けて読み込む。

```css
@import "tailwindcss";
@import "./styles/index.css" layer(components);
@import "./styles/components/badge.css" layer(components);
@import "./styles/components/card.css" layer(components);
@import "./styles/components/button.css" layer(components);
/* actions.css / stack.css / icon.css も、使う分だけ同じように読む */
```

`layer(components)` を付けないと、hisui の CSS が Tailwind の utilities より後ろの層に並び、`className="p-0"` などで上書きできなくなる。レイヤーの外に書いた CSS は、詳細度に関係なく hisui の CSS に勝つ。

`tailwind.css` は、`init` が入れる token block と同じ名前のテーマを定義する。token block を使っている間は読み込まない。

### 書体

部品は書体・文字サイズ・行間を自分で持ち、ページの `body` の指定に頼らない。書体は Wix Madefor Text を使う。書体のファイルはページ側で読み込む。

```css
@import "@fontsource-variable/wix-madefor-text";
```

### ダークテーマ

`data-theme="dark"` を付けた要素の中が dark になる。`<html>` に付ければページ全体、任意の要素に付ければその範囲だけが dark になる。dark の中で `data-theme="light"` を付けると、その中は light に戻る。

`init` が入れる token block は、まだ `.dark` クラスで切り替わる。token block を使っている間は、`<html>` に `data-theme="dark"` と `class="dark"` の両方を付ける。

## `hisui.json`

`init` で生成される consumer 側 config:

```json
{
  "$schema": "https://raw.githubusercontent.com/ashunar0/hisui/main/registry/schema.json",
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
| `css` | token を append する global css の path |
| `aliases.ui` / `aliases.lib` | 生成 file 内の import に使う alias |
| `paths.ui` / `paths.lib` | file 配置先の filesystem path |
| `packageManager` | install 時に使う pm |

手動編集して別 alias / 別 path に変えても OK。

## 環境変数

- `HISUI_REGISTRY` — registry base URL を上書き (default: `https://raw.githubusercontent.com/ashunar0/hisui/main`)。 ローカル開発時は `file:///path/to/hisui` で逃せる

## Available primitives

全 63 個。 各 primitive の demo / props は dev で `pnpm dev` → `/docs` で確認できる。

<details>
<summary>List (alphabetical)</summary>

Accordion / Alert / AlertDialog / AspectRatio / Avatar / Badge / Breadcrumb / Button / Card / Carousel / Chart / Checkbox / Clipboard / Collapsible / ColorPicker / Combobox / Command / DatePicker / Dialog / Drawer / Editable / Empty / Field / Fieldset / FileUpload / Heading / HoverCard / IconButton / Input / Kbd / Listbox / Menu / NumberInput / Pagination / PasswordInput / PinInput / Popover / Progress / QrCode / RadioGroup / RatingGroup / ScrollArea / SegmentGroup / Select / Separator / Sidebar / Skeleton / Slider / Spinner / Splitter / Stack / Steps / Switch / Table / Tabs / TagsInput / Textarea / Toast / Toggle / ToggleGroup / Toolbar / Tooltip / TreeView

</details>

## Repository layout

```
hisui/
├── bin/hisui.mjs              CLI (Node 標準 API のみ)
├── registry/                  shadcn-compatible manifest (機械生成)
│   ├── index.json             全 primitive 一覧
│   ├── init.json              base files manifest
│   └── <name>.json            各 primitive の manifest
├── scripts/
│   ├── build-registry.mjs     registry JSON 生成
│   └── inject-use-client.mjs  必要 primitive に "use client" 注入
└── src/
    ├── lib/{utils,slot}.ts    base utilities
    ├── index.css              token 全 255 行
    └── components/ui/*.tsx    全 63 primitive (source of truth)
```

## License

MIT

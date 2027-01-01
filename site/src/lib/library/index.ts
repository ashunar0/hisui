// このサイトで紹介するライブラリに固有の内容。別のライブラリのサイトを作るときは、このフォルダと、
// 詳細ページの見本（*.hono.tsx・*.react.tsx）の import を変更する
import type { Label } from "../catalog";

export const siteName = "hisui";

/** design-css のコンポーネントに追加しているもの */
export const addedComponents = { Empty: "データ表示" } satisfies Record<string, Label>;

/** React 版だけにあるもの。名前だけを表示する */
export const reactOnlyComponents = {
  TreeView: "データ表示",
  Splitter: "レイアウト・補助",
} satisfies Record<string, Label>;

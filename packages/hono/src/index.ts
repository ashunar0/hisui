// アプリは hisui だけを読み込む。design-css のコンポーネントは、ここからそのまま公開する
export * from "@design-css/hono";
// hisui だけにあるコンポーネント。同じ名前をここに書くと、design-css のものより優先される
export { Empty } from "./components/empty/empty.js";

// Command の操作。画面は react/pages/command.tsx（起動は react/serve.sh）
import { button, click, key, option, outside, snapshot as list, type } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

// 候補が無いときの表示も見る。list-snapshot の snapshot は、ブラウザに渡すと外の変数を読めないので、文字列にして足す
export const snapshot = `(${list})() + " | empty " + [...document.querySelectorAll("[data-part=empty]")].map((e) => e.textContent).join()`;

const input = click("[data-part=input]", "検索欄");
const path = (name) => `/?page=command&case=${name}`;
const clear = ["検索欄を空にする", (page) => page.locator("[data-part=input]").fill("")];
export const scenarios = {
  キーボード: { path: path("inline"), steps: [key("Tab"), key("ArrowDown"), key("ArrowDown"), key("Enter"), key("ArrowUp"), key("ArrowUp"), key("ArrowUp"), key("Enter")] },
  マウス: { path: path("inline"), steps: [option("Profile"), option("Locked", { force: true })] },
  "候補が無い": { path: path("inline"), steps: [input, type("zzz"), key("ArrowDown"), key("Enter"), clear, key("ArrowDown")] },
  "Dialog キーボード": { path: path("dialog"), steps: [key("Tab"), key("Enter"), type("pa"), key("ArrowDown"), key("ArrowDown"), key("Enter"), key("Escape")] },
  "Dialog Esc": { path: path("dialog"), steps: [button("open"), type("zzz"), key("Escape"), button("open"), key("ArrowDown"), key("Escape")] },
  "Dialog 一覧から Esc": { path: path("dialog"), steps: [button("open"), option("Profile"), key("Escape"), key("Escape")] },
  "Dialog 外側": { path: path("dialog"), steps: [button("open"), outside] },
  制御: { path: path("controlled"), steps: [button("open"), type("theme"), key("ArrowDown"), key("Enter"), button("open"), key("Escape")] },
};

// Accordion の操作。画面は react/pages/accordion.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const item = (value) => [`項目${value}`, (page) => page.getByText(`項目${value}`, { exact: true }).click()];
// ページ内検索などで、ブラウザが直接開閉したとき
const browser = (index, open) => [
  `ブラウザが ${index} を${open ? "開く" : "閉じる"}`,
  (page) =>
    page.evaluate(([index, open]) => void (document.querySelectorAll("details")[index].open = open), [index, open]),
];

const path = (name, query = "") => `/?page=accordion&case=${name}${query}`;
const basic = [item("b"), item("b"), item("a"), key("Tab"), key("Enter"), button("中から B"), browser(0, true), browser(0, false), browser(2, true)];
const controlled = [item("b"), button("lock"), item("a"), browser(0, true), browser(1, false), button("clear"), button("lock"), item("a"), button("中から B")];
export const scenarios = {
  基本: { path: path("basic"), steps: basic },
  "閉じられる": { path: path("basic", "&collapsible"), steps: basic },
  複数: { path: path("basic", "&multiple"), steps: basic },
  無効: { path: path("disabled"), steps: [key("Tab"), browser(1, true)] },
  制御: { path: path("controlled"), steps: controlled },
  "複数の制御": { path: path("controlled", "&multiple"), steps: controlled },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

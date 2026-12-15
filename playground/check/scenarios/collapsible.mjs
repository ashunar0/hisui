// Collapsible の操作。画面は react/pages/collapsible.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const trigger = ["詳細", (page) => page.getByText("詳細", { exact: true }).click()];
// ページ内検索などで、ブラウザが直接開閉したとき
const browser = (open) => [
  `ブラウザが${open ? "開く" : "閉じる"}`,
  (page) => page.evaluate((open) => void (document.querySelector("details").open = open), open),
];

const path = (name) => `/?page=collapsible&case=${name}`;
export const scenarios = {
  基本: { path: path("basic"), steps: [trigger, trigger, key("Enter"), key("Space"), browser(true), browser(false), trigger, button("中から閉じる")] },
  "最初から開く": { path: path("opened"), steps: [trigger, browser(true)] },
  無効: { path: path("disabled"), steps: [key("Tab"), browser(true)] },
  preventDefault: { path: path("prevented"), steps: [trigger, browser(true)] },
  制御: {
    path: path("controlled"),
    steps: [trigger, button("外から切り替え"), button("lock"), trigger, browser(true), button("外から切り替え"), browser(false), trigger, button("lock"), browser(false)],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

// Checkbox の操作。画面は react/pages/checkbox.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const box = (name) => [name, (page) => page.getByText(name, { exact: true }).click()];

const path = (name) => `/?page=checkbox&case=${name}`;
export const scenarios = {
  基本: {
    path: path("basic"),
    steps: [box("A"), box("B"), key("Space"), ["C", (page) => page.getByText("C", { exact: true }).click({ force: true })], box("D"), box("E"), box("E"), button("送信"), button("リセット"), button("送信")],
  },
  すべて: { path: path("all"), steps: [box("すべて"), box("子1"), box("すべて"), box("すべて"), box("子2"), box("子2")] },
  "一部のまま": { path: path("kept"), steps: [box("一部"), box("一部")] },
  ref: { path: path("ref"), steps: [button("フォーカス"), key("Space")] },
  // Hono 版では「違う」になる（ただの値では、最初の状態と区別できないため）。signal で渡したときは signal.mjs で見る
  断る: { path: path("refused"), steps: [box("断る"), box("断る")] },
  Field: { path: path("field"), steps: [box("項目")] },
  "Field の中の Group": { path: path("group"), steps: [box("A")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

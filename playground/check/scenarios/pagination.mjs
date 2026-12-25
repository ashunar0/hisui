// Pagination の操作。画面は react/pages/pagination.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const part = (part) => [part, (page) => page.locator(`[data-part="${part}"]`).click()];
// 押せないときも押してみる
const link = (name) => [name, (page) => page.getByText(name, { exact: true }).first().click({ force: true })];

const path = (name) => `/?page=pagination&case=${name}`;
const arrows = [part("next-trigger"), part("last-trigger"), part("prev-trigger"), part("first-trigger")];
export const scenarios = {
  基本: { path: path("basic"), steps: [...arrows, button("page 4"), button("page 5"), button("page 5"), key("Tab"), key("Enter")] },
  "端で押したあとのキーボード操作": {
    path: path("short"),
    steps: [["next に移る", (page) => page.locator("[data-part=next-trigger]").focus()], ...Array(4).fill(key("Enter")), key("Shift+Tab"), key("Enter")],
  },
  "利用側の disabled": { path: path("off"), steps: [key("Tab")] },
  "端で押したリンク": { path: path("clientLink"), steps: [["次に移る", (page) => page.getByText("次").focus()], key("Enter"), key("Enter"), key("Shift+Tab"), key("Enter")] },
  "左右と両端を増やす": { path: path("wide"), steps: [...arrows] },
  tone: { path: path("tone-accent"), steps: [part("next-trigger"), button("page 1")] },
  // 番号が見えないと、文字で探せず「操作できなかった手順」に出る
  番号の中身を省く: { path: path("noChildren"), steps: [link("4"), link("10"), link("七")] },
  番号の中身を省いたリンク: { path: path("noChildrenLink"), steps: [link("2")] },
  "0 件": { path: path("empty"), steps: [] },
  リンク: { path: path("link"), steps: [part("next-trigger"), link("2")] },
  asChild: { path: path("asChild"), steps: [link("次"), link("次"), link("次"), link("前")] },
  制御: {
    path: path("controlled"),
    steps: [part("next-trigger"), button("lock"), part("next-trigger"), button("page 1"), button("lock"), button("set 99"), part("prev-trigger"), button("30 件"), part("prev-trigger")],
  },
  "件数が減る": { path: path("shrink"), steps: [button("件数"), part("prev-trigger"), button("件数")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

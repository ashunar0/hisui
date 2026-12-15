// Popover、Tabs、Tooltip、Carousel の、React 版と Hono 版。playground/hono で pnpm dev を起動し、
// 1 つ目に http://localhost:5340/signal/samples-react、2 つ目に http://localhost:5340/signal/samples を渡す
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const tab = (name) => [
  name,
  (page) => page.getByRole("tab", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const outside = ["外側", (page) => page.mouse.click(1000, 700)];
const focus = (name) => [
  `${name} にフォーカス`,
  (page) => page.getByRole("button", { name, exact: true }).focus(),
];
const hover = (name) => [
  `${name} に乗せる`,
  (page) => page.getByRole("button", { name, exact: true }).hover(),
];
const away = ["離れる", (page) => page.mouse.move(1000, 700)];
const slide = (name) => [
  name,
  async (page) => {
    await page.getByRole("button", { name, exact: true }).click();
    await page.waitForTimeout(700);
  },
];

export const snapshot = () => {
  const label = (e) =>
    e === document.body
      ? "body"
      : (e.getAttribute("aria-label") ?? e.textContent.trim().slice(0, 8));
  const all = (selector) =>
    [...document.querySelectorAll(selector)].filter((e) => e.checkVisibility());
  const box = (e) => {
    const { x, y, width, height } = e.getBoundingClientRect();
    return [x, y, width, height].map(Math.round);
  };
  return [
    `フォーカス ${label(document.activeElement)}`,
    `選択中 ${all("[role=tab][aria-selected=true]").map(label)}`,
    `中身 ${all("[role=tabpanel]").map(label)}`,
    `aria-controls の先 ${all("[role=tab][aria-selected=true]").map((e) => document.getElementById(e.getAttribute("aria-controls"))?.textContent)}`,
    `tabindex ${all("[role=tab]").map((e) => e.tabIndex)}`,
    `背景 ${all("[data-part=indicator]").map(box)}`,
    `popover ${all("[popover]").map(box)} 矢印 ${all("[popover] > [data-part=arrow]").map((e) => `${e.dataset.side} ${box(e)}`)}`,
    `expanded ${all("[aria-haspopup=dialog]").map((e) => e.getAttribute("aria-expanded"))}`,
    `説明 ${all("[aria-describedby]").map((e) => document.getElementById(e.getAttribute("aria-describedby"))?.textContent)}`,
    `スライド ${all("[data-part=progress-text]").map((e) => e.textContent)} 左端 ${all("[data-part=item-group]").map((e) => Math.round(e.scrollLeft))} inert ${all("[data-part=item]").map((e) => e.inert)}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

export const scenarios = {
  tabs: {
    path: "",
    steps: [tab("B"), key("ArrowRight"), key("ArrowRight"), key("End"), key("Home"), key("Tab"), key("Shift+Tab")],
  },
  "tabs（制御）": {
    path: "",
    steps: [tab("制御 B"), key("ArrowLeft"), button("B にする")],
  },
  "popover（マウス）": {
    path: "",
    steps: [button("Popover"), button("Popover"), button("Popover"), button("閉じる"), button("Popover"), outside],
  },
  "popover（キーボード）": {
    path: "",
    steps: [focus("Popover"), key("Enter"), key("Tab"), key("Escape"), key("Enter"), key("Shift+Tab"), key("Shift+Tab")],
  },
  "popover（制御）": {
    path: "",
    steps: [button("Popover を外から開く"), button("閉じさせない"), button("制御を閉じる"), key("Escape"), outside, button("制御 Popover"), button("閉じさせない"), key("Escape"), button("制御 Popover")],
  },
  "popover（開いたまま外す）": {
    path: "",
    steps: [button("Popover"), button("Popover を外す")],
  },
  "tooltip（制御）": {
    path: "",
    steps: [hover("制御 Tooltip"), away, hover("制御 Tooltip"), button("Tooltip の無効を切り替え"), hover("制御 Tooltip"), button("Tooltip の無効を切り替え"), hover("制御 Tooltip"), key("Escape")],
  },
  "carousel（制御）": {
    path: "",
    steps: [slide("最後のスライド"), slide("Previous slide"), slide("スライドを固定"), slide("Next slide"), slide("スライドを固定"), slide("Next slide")],
  },
};

// Tabs の操作。画面は react/pages/tabs.tsx（起動は react/serve.sh）
const tab = (name) => [
  name,
  (page) => page.getByRole("tab", { name, exact: true }).click(),
];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];

export const snapshot = () => {
  const label = (e) =>
    e === document.body ? "body" : e.textContent.trim().slice(0, 8);
  const all = (selector) =>
    [...document.querySelectorAll(selector)].filter((e) => e.checkVisibility());
  // 選択中のタブと、その背景（下線）の左右の位置
  const gaps = all("[data-scope=tabs][data-part=indicator]").map((e) => {
    const selected = e.parentElement.querySelector("[aria-selected=true]");
    if (!selected) return "-";
    const [i, t] = [e, selected].map((x) => x.getBoundingClientRect());
    // 縦の下線は、変更後だけ右端に引く
    if (i.width < 4) return "縦の線";
    // 変更前は、整数に丸めた位置に置いていた
    return Math.hypot(i.x - t.x, i.right - t.right) < 1.5 ? "合っている" : "ずれ";
  });
  const linked = all("[role=tab][aria-selected=true]").map((e) => {
    const panel = document.getElementById(e.getAttribute("aria-controls"));
    if (/\s/.test(e.id)) return "id に空白";
    return panel
      ? `${label(panel)}${panel.getAttribute("aria-labelledby") === e.id ? "" : "（名前が違う）"}`
      : "-";
  });
  return [
    `フォーカス ${label(document.activeElement)}`,
    `選択中 ${all("[role=tab][aria-selected=true]").map(label)}`,
    `中身 ${all("[role=tabpanel]").map(label)}`,
    `aria-controls の先 ${linked}`,
    `tabindex ${all("[role=tab]").map((e) => e.tabIndex)}`,
    `向き ${all("[role=tablist]").map((e) => e.getAttribute("aria-orientation"))}`,
    `背景 ${gaps}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=tabs&case=${name}`;
const arrows = (next, prev) => [
  tab("A"),
  key(next),
  key(next),
  key(next),
  key(prev),
  key("Home"),
  key("End"),
];
export const scenarios = {
  横: { path: path("basic"), steps: [...arrows("ArrowRight", "ArrowLeft"), key("ArrowDown"), key("Tab"), key("Shift+Tab")] },
  縦: { path: path("basic&vertical"), steps: [...arrows("ArrowDown", "ArrowUp"), key("ArrowRight")] },
  "縦 下線": { path: path("basic&vertical&plain"), steps: arrows("ArrowDown", "ArrowUp") },
  下線: { path: path("basic&plain"), steps: arrows("ArrowRight", "ArrowLeft") },
  manual: {
    path: path("basic&manual"),
    steps: [tab("A"), key("ArrowRight"), key("ArrowRight"), key("Enter"), key("ArrowLeft"), key("Space")],
  },
  "最初から Tab で入る": {
    path: path("button"),
    steps: [key("Tab"), key("ArrowRight"), key("Tab"), key("Shift+Tab")],
  },
  "選択なし": { path: path("empty"), steps: [key("Tab"), tab("D"), key("ArrowLeft")] },
  "無い値を選択中": { path: path("missing"), steps: [key("Tab"), key("ArrowRight"), key("Tab"), key("Shift+Tab")] },
  "無効なタブを選択中": { path: path("selectedDisabled"), steps: [key("Tab"), key("ArrowLeft")] },
  "空白のある値と、選択中のタブが変わるとき": {
    path: path("changing"),
    steps: [
      tab("タブ1"), tab("タブ2"), button("無い値"), button("前"), key("Tab"), button("最初の値"), button("無効"), button("前"), key("Tab"),
      button("無効"), button("前"), key("Tab"), button("減らす"), button("前"), key("Tab"),
    ],
  },
  制御: {
    path: path("controlled"),
    steps: [tab("D"), button("set D"), tab("A"), button("set D"), button("lock"), tab("A"), key("ArrowLeft")],
  },
  入れ子: {
    path: path("nested"),
    steps: [tab("A"), key("ArrowRight"), key("End"), tab("X"), key("ArrowRight")],
  },
  "preventDefault": { path: path("prevented"), steps: [tab("B"), tab("A"), key("ArrowRight")] },
  "右から左": { path: path("rtl"), steps: [tab("A"), key("ArrowLeft"), key("ArrowRight")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

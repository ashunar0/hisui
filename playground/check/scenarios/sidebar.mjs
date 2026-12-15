// Sidebar の操作。画面は react/pages/sidebar.tsx（起動は react/serve.sh）
// 0.2.0 は日本語
const names = { "Open sidebar": /^(Open sidebar|サイドバーを開く)$/, "Close sidebar": /^(Close sidebar|サイドバーを閉じる)$/ };
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name: names[name] ?? name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const size = (width) => [
  `幅 ${width}`,
  (page) => page.setViewportSize({ width, height: 800 }),
];

export const snapshot = () => {
  const root = document.querySelector("aside");
  const action = document.querySelector("[aria-label=その他]");
  const trigger = document.querySelector("button:is([aria-label$=' sidebar'], [aria-label^=サイドバー])");
  return [
    `左 ${root.getBoundingClientRect().left} 幅 ${root.getBoundingClientRect().width}`,
    `フォーカス ${document.activeElement.ariaLabel ?? document.activeElement.textContent.trim().slice(0, 8)}`,
    // Hono 版の Menu ができるまで、Menu を使う画面には無い
    action &&
      `その他 ${getComputedStyle(action).opacity} 開いている ${action.ariaExpanded}`,
    `ボタン ${trigger.ariaLabel}`,
  ].join(" | ");
};

const path = "/?page=sidebar&case=plain";
export const scenarios = {
  開閉: {
    path,
    steps: [button("Close sidebar"), button("Open sidebar"), size(800), size(1100), button("Close sidebar"), size(800), size(1100)],
  },
  幅だけ: { path, steps: [size(800), button("Open sidebar"), size(1100), button("Close sidebar")] },
  "行のボタン": {
    path,
    steps: [["行に乗せる", (page) => page.getByText("リンク").hover()], button("その他"), ["外に動かす", (page) => page.mouse.move(800, 700)], key("Shift+Tab")],
  },
  "その他のボタン（Menu）": {
    path: "/?page=sidebar&case=basic",
    steps: [
      ["行に乗せる", (page) => page.getByText("リンク").hover()],
      button("その他"),
      ["外に動かす", (page) => page.mouse.move(800, 700)],
      key("Escape"),
      key("Shift+Tab"),
    ],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

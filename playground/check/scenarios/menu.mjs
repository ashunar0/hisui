// Menu の操作。画面は react/pages/menu.tsx（起動は react/serve.sh）
const open = ["open", (page) => page.locator("button", { hasText: /^open/ }).click()];
const openByKey = [
  "open（Enter）",
  async (page) => {
    await page.locator("button", { hasText: /^open/ }).focus();
    await page.keyboard.press("Enter");
  },
];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const item = (name) => [
  name,
  (page) => page.locator("[role^=menuitem]", { hasText: name }).click(),
];
const hover = (name) => [
  `${name} に重ねる`,
  async (page) => {
    await page.locator("[role^=menuitem]", { hasText: name }).hover();
    await page.mouse.move(1, 1, { steps: 1 });
    await page.locator("[role^=menuitem]", { hasText: name }).hover();
  },
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const outside = ["外側", (page) => page.mouse.click(5, 780)];

export const snapshot = () => {
  const label = (e) =>
    e === document.body ? "body" : e.textContent.trim().slice(0, 12);
  const menus = [...document.querySelectorAll("[role=menu]")]
    .filter((e) => e.checkVisibility())
    .map((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + 12);
      const current = e.querySelector("[data-highlighted]");
      const positioner = getComputedStyle(e.parentElement);
      return [
        [x, y, width, height].map(Math.round),
        e.contains(hit) ? "手前" : "隠れている",
        `z ${positioner.zIndex}`,
        `候補 ${current && label(current)}`,
        `選択中 ${[...e.querySelectorAll("[aria-checked=true]")].map(label)}`,
      ].join(" ");
    });
  return [
    `フォーカス ${label(document.activeElement)}`,
    ...menus,
    `expanded ${[...document.querySelectorAll("[aria-haspopup=menu]")].map((e) => e.getAttribute("aria-expanded"))}`,
    `dialog ${document.querySelectorAll("dialog[data-scope=dialog][open]").length}`,
    `log ${(window.log ?? []).join()}`,
    location.hash,
  ].join(" | ");
};

const path = (name) => `/?page=menu&case=${name}`;
export const scenarios = {
  キーボード: {
    path: path("basic"),
    steps: [openByKey, key("ArrowDown"), key("ArrowDown"), key("Home"), key("End"), key("a"), key("Enter"), openByKey, key("Escape"), openByKey, key("Tab")],
  },
  マウス: {
    path: path("basic"),
    steps: [open, hover("Banana"), item("Banana"), open, outside, open, open],
  },
  "無効な項目": {
    path: path("basic"),
    steps: [open, ["Cherry", (page) => page.locator("[role=menuitem]", { hasText: "Cherry" }).click({ force: true })]],
  },
  サブメニュー: {
    path: path("sub"),
    steps: [openByKey, key("ArrowDown"), key("ArrowRight"), key("ArrowDown"), key("ArrowLeft"), key("ArrowRight"), key("Enter"), open, hover("More"), item("Two")],
  },
  "チェックと選択": {
    path: path("options"),
    steps: [open, item("Check"), item("Y"), key("Escape"), open],
  },
  制御: {
    path: path("controlled"),
    steps: [button("set true"), key("Escape"), button("lock"), open, button("lock"), open, key("Escape")],
  },
  右クリック: {
    path: path("context"),
    steps: [["右クリック", (page) => page.getByText("area").click({ button: "right" })], key("ArrowDown"), key("Enter")],
  },
  リンク: { path: path("link"), steps: [openByKey, key("Enter")] },
  "Dialog の中": {
    path: path("inDialog"),
    steps: [open, key("ArrowDown"), key("Escape"), open, item("Date"), key("Escape")],
  },
  "Popover の中": {
    path: path("inPopover"),
    steps: [open, item("Date"), open, key("Escape"), key("Escape")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

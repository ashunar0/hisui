// Popover の操作。画面は react/pages/popover.tsx（起動は react/serve.sh）
// ボタンは文字で探す。変更前は CloseTrigger に aria-label="close" が付き、名前では探せない
const button = (page, text) =>
  page
    .locator("button, [role=button], [tabindex='0']")
    .filter({ hasText: new RegExp(`^${text}\\s*$`) });
const click = (text) => [text, (page) => button(page, text).click()];
const enter = (text) => [
  `${text}（Enter）`,
  async (page) => {
    await button(page, text).focus();
    await page.keyboard.press("Enter");
  },
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const type = (text) => [text, (page) => page.keyboard.type(text)];
const outside = ["外側", (page) => page.mouse.click(5, 780)];

export const snapshot = () => {
  const label = (element) =>
    element === document.body
      ? "body"
      : element.matches("[data-scope=popover][data-part=content]")
        ? "content"
        : element.matches("input")
          ? (element.getAttribute("aria-label") ?? "input")
          : element.textContent.trim().slice(0, 12);
  const isOpen = (e) =>
    e.dataset.state === "open" ||
    e.matches(":popover-open, dialog[data-scope=drawer][open]");
  const popups = [...document.querySelectorAll("[data-part=content]")]
    .filter((e) => e.dataset.scope !== "dialog" && isOpen(e))
    .map((e) => {
      const { x, y, width } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + 12);
      return `${e.dataset.scope} ${e.contains(hit) ? "手前" : "隠れている"}`;
    });
  const dialogs = document.querySelectorAll("dialog[data-scope=dialog][open]");
  return [
    `フォーカス ${label(document.activeElement)}`,
    `開いている ${popups.sort()}`,
    `dialog ${dialogs.length}`,
    `expanded ${[...document.querySelectorAll("[aria-haspopup=dialog]")].map((e) => e.getAttribute("aria-expanded"))}`,
    `log ${(window.log ?? []).join()}`,
    ...[...document.querySelectorAll("[data-testid]")].map((e) => e.textContent),
  ].join(" | ");
};

const path = (name) => `/?page=popover&case=${name}`;
export const scenarios = {
  "basic マウス": {
    path: path("basic"),
    steps: [click("open"), click("open"), click("open"), click("close"), click("open"), outside, click("open"), click("after")],
  },
  "basic キーボード": {
    path: path("basic"),
    steps: [enter("open"), key("Tab"), key("Enter"), key("Enter"), key("Escape"), key("Enter"), key("Tab"), key("Tab"), key("Shift+Tab")],
  },
  "basic Shift+Tab で出る": {
    path: path("basic"),
    steps: [enter("open"), key("Shift+Tab"), key("Shift+Tab")],
  },
  "制御 外から開く": {
    path: path("controlled"),
    steps: [click("set true"), click("set false"), click("set true"), key("Escape"), click("open"), outside],
  },
  "制御 断る": {
    path: path("controlled"),
    steps: [click("open"), click("lock"), click("close"), key("Escape"), outside, click("open"), click("lock"), key("Escape"), click("open")],
  },
  "制御 外から開いて断る": {
    path: path("controlled"),
    steps: [click("set true"), click("lock"), click("close"), key("Escape"), outside, click("lock"), click("close")],
  },
  "制御 外す": { path: path("controlled"), steps: [click("open"), click("remove")] },
  "最初から開いて足し、外す": {
    path: path("mounted"),
    steps: [click("mount"), click("remove"), click("mount"), key("Escape"), click("open")],
  },
  "フォームの送信": {
    path: path("form"),
    steps: [click("open"), click("save"), click("open"), type("a"), key("Enter")],
  },
  "preventDefault で開かない": { path: path("prevented"), steps: [click("open")] },
  "Dialog に切り替える": {
    path: path("toDialog"),
    steps: [click("open"), click("to dialog"), click("close dialog"), click("open")],
  },
  "外の Dialog を開く": {
    path: path("openDialog"),
    steps: [click("open"), click("open dialog"), click("close dialog"), click("open")],
  },
  "button 以外の Trigger": {
    path: path("div"),
    steps: [click("open"), click("open"), click("open"), outside],
  },
  "操作できる要素が無い": {
    path: path("noFocusable"),
    steps: [click("open"), key("Escape")],
  },
  入れ子: {
    path: path("nested"),
    steps: [click("open"), click("open inner"), key("Escape"), click("open inner"), click("close inner"), click("open inner"), outside],
  },
  "Dialog の中": {
    path: path("inDialog"),
    steps: [
      click("open"),
      ["Select", (page) => page.locator("[data-scope=select][data-part=trigger]").click()],
      key("Escape"),
      key("Escape"),
      key("Escape"),
    ],
  },
  "Dialog の中 外側": {
    path: path("inDialog"),
    steps: [click("open"), outside, outside],
  },
  "Drawer の中": {
    path: path("inDrawer"),
    steps: [click("open"), type("a"), key("Escape"), key("Escape")],
  },
  "Drawer の中 外側": {
    path: path("inDrawer"),
    steps: [click("open"), outside, click("open")],
  },
  "中の Select": {
    path: path("select"),
    steps: [
      click("open"),
      ["Select", (page) => page.locator("[data-scope=select][data-part=trigger]").click()],
      ["Vue", (page) => page.getByRole("option", { name: "Vue" }).click()],
      ["Select", (page) => page.locator("[data-scope=select][data-part=trigger]").click()],
      key("Escape"),
      key("Escape"),
    ],
  },
  "中の Combobox": {
    path: path("combobox"),
    steps: [
      click("open"),
      type("v"),
      key("Escape"),
      key("Escape"),
      click("open"),
      type("v"),
      outside,
    ],
  },
  "中の TagsInput": {
    path: path("tags"),
    steps: [
      click("open"),
      ["入力欄", (page) => page.locator("[data-scope=tags-input][data-part=input]").click()],
      type("a"),
      key("Enter"),
      key("Escape"),
    ],
  },
  "中の Menu": {
    path: path("menu"),
    steps: [click("open"), click("Actions"), key("ArrowDown"), key("Escape"), click("Actions"), key("Enter"), key("Escape")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

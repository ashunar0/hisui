// Drawer の操作。画面は react/pages/drawer.tsx（起動は react/serve.sh）
// ボタンは文字で探す。変更前は CloseTrigger に aria-label が付くことがあり、名前では探せない
const button = (page, text) =>
  page.locator("button").filter({ hasText: new RegExp(`^${text}\\s*$`) });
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
// 右から出るので、左下が外側になる
const outside = ["外側", (page) => page.mouse.click(5, 780)];

export const snapshot = () => {
  const label = (element) =>
    element === document.body
      ? "body"
      : element.matches("input")
        ? (element.getAttribute("aria-label") ?? "input")
        : element.matches("[data-part=content]")
          ? `${element.dataset.scope} content`
          : element.textContent.trim().slice(0, 12);
  const isOpen = (e) =>
    e.matches("dialog:not([popover])")
      ? e.open
      : e.dataset.state === "open" || e.matches(":popover-open");
  const contents = [...document.querySelectorAll("[data-part=content]")]
    .filter(isOpen)
    .map((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + 8);
      const box = e.dataset.scope === "drawer" ? ` ${[x, y, width, height].map(Math.round)}` : "";
      return `${e.dataset.scope}${box} ${e.contains(hit) ? "手前" : "隠れている"}`;
    });
  return [
    `フォーカス ${label(document.activeElement)}`,
    `開いている ${contents.sort()}`,
    `expanded ${[...document.querySelectorAll("[data-scope=button][aria-haspopup=dialog]")].map((e) => e.getAttribute("aria-expanded"))}`,
    // 変更前は、閉じるときに onOpenChange を 2 回呼ぶ。続けて同じものは 1 つにまとめる
    `log ${(window.log ?? []).filter((text, i, all) => text !== all[i - 1]).join()}`,
    // 背面のスクロールを止める場所は、変更前が body、変更後が html
    `スクロール ${[document.body, document.documentElement].some((e) => getComputedStyle(e).overflowY === "hidden") ? "止める" : "できる"}`,
    ...[...document.querySelectorAll("[data-testid]")].map((e) => e.textContent),
    ...[...document.querySelectorAll("[data-scope=toast][data-part=root][data-state=open]")].map((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      return `Toast ${e.closest("dialog")?.dataset.scope ?? "body"} ${e.contains(hit) ? "手前" : "隠れている"}`;
    }),
  ].join(" | ");
};

const toastClose = [
  "Toast を閉じる",
  (page) => page.locator("[data-scope=toast][data-state=open] [data-part=close-trigger]").first().click(),
];
const path = (name) => `/?page=drawer&case=${name}`;
const select = ["Select", (page) => page.locator("[data-scope=select][data-part=trigger]").click()];
export const scenarios = {
  "basic マウス": {
    path: path("basic"),
    steps: [click("open d"), click("close d"), click("open d"), outside, click("open d"), key("Escape"), click("after")],
  },
  "basic キーボード": {
    path: path("basic"),
    steps: [enter("open d"), type("a"), key("Tab"), key("Enter"), key("Enter"), key("Escape")],
  },
  ...Object.fromEntries(
    ["left", "top", "bottom"].map((placement) => [
      `placement ${placement}`,
      { path: `${path("basic")}&placement=${placement}`, steps: [click("open d"), click("close d")] },
    ]),
  ),
  非モーダル: {
    path: `${path("basic")}&nonmodal`,
    steps: [click("open d"), click("after"), click("close d"), click("open d"), key("Escape")],
  },
  "制御 外から開く": {
    path: path("controlled"),
    steps: [click("set true"), click("rerender"), click("set false"), click("set true"), key("Escape"), click("open d"), outside],
  },
  "制御 断る": {
    path: path("controlled"),
    steps: [click("open d"), click("lock"), click("close d"), key("Escape"), key("Escape"), outside, click("lock"), key("Escape"), click("open d")],
  },
  // 理由は dialog.mjs の escTwice と同じ
  "制御 断る（Esc を続けて 2 回）": {
    path: path("controlled"),
    steps: [click("open d"), click("lock"), ["Esc 2 回", async (page) => { await page.keyboard.press("Escape"); await page.keyboard.press("Escape"); }], click("lock"), key("Escape"), click("open d")],
  },
  "制御 外す": { path: path("controlled"), steps: [click("open d"), click("remove")] },
  "最初から開いて足し、外す": {
    path: path("mounted"),
    steps: [click("mount"), click("remove"), click("mount"), key("Escape"), click("open d")],
  },
  入れ子: {
    path: path("nested"),
    steps: [click("open d"), click("open inner"), key("Escape"), click("open inner"), click("close inner"), key("Escape")],
  },
  "中の Dialog": {
    path: path("withDialog"),
    steps: [click("open d"), click("open dialog"), key("Escape"), click("open dialog"), click("close both")],
  },
  "中の Dialog を開いたまま外側だけ閉じる": {
    path: path("outerOnly"),
    steps: [click("set true"), click("open dialog"), click("close outer"), click("after"), click("set true"), click("open dialog")],
  },
  "中の Toast": {
    path: path("toast"),
    steps: [click("open d"), click("toast"), toastClose, click("toast"), click("close d"), click("after"), toastClose],
  },
  "Dialog の中": {
    path: path("inDialog"),
    steps: [click("open d"), type("a"), key("Escape"), key("Escape")],
  },
  "中の Select": {
    path: path("select"),
    steps: [click("open d"), select, ["Vue", (page) => page.getByRole("option", { name: "Vue" }).click()], select, key("Escape"), key("Escape")],
  },
  "中の Combobox": {
    path: path("combobox"),
    steps: [click("open d"), ["入力欄", (page) => page.locator("[data-scope=combobox][data-part=input]").click()], type("v"), key("Escape"), key("Escape")],
  },
  "中の Menu": {
    path: path("menu"),
    steps: [click("open d"), click("Actions"), key("ArrowDown"), key("Escape"), key("Escape")],
  },
  "中の Popover": {
    path: path("popover"),
    steps: [click("open d"), click("open popover"), type("a"), key("Escape"), key("Escape")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

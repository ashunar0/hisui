// Tooltip の操作。画面は react/pages/tooltip.tsx（起動は react/serve.sh）
const button = (page, text) =>
  page.locator("button").filter({ hasText: new RegExp(`^${text}\\s*$`) });
const click = (text) => [text, (page) => button(page, text).click()];
// マウスを乗せる。手順のあとに 330ms 待つので、出るまで（400ms）の足りない分だけ待つ
const hover = (text, wait = 200) => [
  `${text} に乗せる（${wait}）`,
  async (page) => {
    await button(page, text).hover();
    await page.waitForTimeout(wait);
  },
];
const away = ["離れる", (page) => page.mouse.move(900, 700)];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const focus = (selector) => [`フォーカス ${selector}`, (page) => page.locator(selector).focus()];
const wait = (ms) => [`待つ ${ms}`, (page) => page.waitForTimeout(ms)];

export const snapshot = () => {
  const label = (e) =>
    e === document.body
      ? "body"
      : e.matches("input")
        ? (e.getAttribute("aria-label") ?? "input")
        : e.matches("[data-part=content]")
          ? `${e.dataset.scope} content`
          : e.textContent.trim().slice(0, 12);
  const tips = [...document.querySelectorAll("[role=tooltip]")].filter(
    (e) => e.dataset.state === "open" || e.matches(":popover-open"),
  );
  const described = [...document.querySelectorAll("[aria-describedby]")]
    .filter((e) => e.matches("button, input"))
    .map((e) => {
      const ids = e.getAttribute("aria-describedby").split(" ");
      return `${label(e)}→${ids.map((id) => document.getElementById(id)?.textContent)}`;
    });
  return [
    `フォーカス ${label(document.activeElement)}`,
    `出ている ${tips.map((e) => {
      const { x, y } = e.getBoundingClientRect();
      return `${e.textContent} ${Math.round(x)},${Math.round(y)}`;
    })}`,
    `説明 ${described}`,
    `ほか ${[...document.querySelectorAll("dialog:open, [data-scope=drawer][data-state=open][data-part=content]")].map((e) => e.dataset.scope)}`,
    // 変更前は、出る前に離れたときも onOpenChange(false) を呼ぶ。続けて同じものと一緒に除く
    `log ${(window.log ?? [])
      .filter((text, i, all) => {
        const [name, open] = text.split(":");
        const last = all.slice(0, i).findLast((t) => t.startsWith(name + ":"));
        return open ? text !== last && (open === "true" || last) : true;
      })
      .join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=tooltip&case=${name}`;
export const scenarios = {
  "マウス 乗せて離れる": {
    path: path("basic"),
    steps: [hover("a", 0), wait(100), away, hover("a", 0), away, hover("a"), key("Escape"), away, hover("a")],
  },
  "マウス 押す": {
    path: path("basic"),
    steps: [hover("a"), click("a"), wait(300), away, hover("a")],
  },
  キーボード: {
    path: path("basic"),
    steps: [focus("input"), key("Tab"), key("Escape"), key("Tab"), key("Shift+Tab"), key("Enter"), key("Tab")],
  },
  "フォーカスしたまま、マウスを乗せて離れる": {
    path: path("basic"),
    steps: [focus("input"), key("Tab"), hover("a"), away],
  },
  "ほかの Tooltip へ移る": {
    path: path("group"),
    steps: [hover("a"), hover("b", 0), hover("a", 0), hover("c", 0), away, hover("c", 0), hover("a", 0)],
  },
  "閉じてから、ほかの Tooltip へ移る": {
    path: path("group"),
    steps: [hover("a"), away, hover("b", 0), wait(100)],
  },
  "フォーカスで出したまま、ほかに乗せる": {
    path: path("group"),
    steps: [key("Tab"), hover("b", 0), away, key("Tab"), key("Tab")],
  },
  制御: {
    path: path("controlled"),
    steps: [focus("input"), key("s"), key("c"), key("s"), key("Escape"), hover("a"), key("r"), away],
  },
  "制御 断る": {
    path: path("controlled"),
    steps: [focus("input"), key("s"), key("l"), key("Escape"), hover("a"), away, key("l"), key("Escape")],
  },
  "制御 無効と外す": {
    path: path("controlled"),
    steps: [focus("input"), key("s"), key("d"), hover("a"), key("d"), away, key("s"), key("x"), key("x")],
  },
  最初から開く: { path: path("defaultOpen"), steps: [key("Escape"), hover("a")] },
  無効: { path: path("disabled"), steps: [hover("a"), away, key("Tab")] },
  文の中: { path: path("text"), steps: [hover("用語"), away] },
  入力欄: {
    path: path("input"),
    steps: [["入力欄を押す", (page) => page.locator("input").click()], wait(300), away, key("Tab"), key("Shift+Tab")],
  },
  フォーム: { path: path("form"), steps: [hover("plain"), click("plain")] },
  スクロール: {
    path: path("scroll"),
    steps: [
      hover("a"),
      ["枠の中をスクロール", (page) => page.getByTestId("box").evaluate((e) => e.scrollBy(0, 10))],
      away,
      hover("a"),
      ["ページをスクロール", (page) => page.evaluate(() => scrollBy(0, 10))],
    ],
  },
  "Popover のボタン": {
    path: path("popover"),
    steps: [hover("a"), click("a"), key("Escape"), away, key("Tab"), hover("a")],
  },
  "Dialog の中": {
    path: path("inDialog"),
    steps: [click("open"), hover("a"), away, hover("a"), key("Escape")],
  },
  "Drawer の中": {
    path: path("inDrawer"),
    steps: [click("open"), hover("a"), away, hover("a"), key("Escape")],
  },
  "Dialog を開くボタン": {
    path: path("onDialogTrigger"),
    steps: [hover("a"), click("a"), click("close"), away, key("Tab"), key("Enter"), key("Escape")],
  },
  ...Object.fromEntries(
    ["top", "left", "right", "bottom-start", "bottom-end"].map((placement) => [
      `placement ${placement}`,
      { path: `${path("basic")}&placement=${placement}`, steps: [hover("a")] },
    ]),
  ),
};

export const modes = { normal: {}, strict: { query: "&strict" } };

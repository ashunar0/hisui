// HoverCard の操作。画面は react/pages/hover-card.tsx（起動は react/serve.sh）
const button = (page, text) =>
  page.locator("button, a").filter({ hasText: new RegExp(`^${text}\\s*$`) });
const click = (text) => [text, (page) => button(page, text).click()];
const hover = (text) => [`${text} に乗せる`, (page) => button(page, text).hover()];
const away = ["離れる", (page) => page.mouse.move(900, 700)];
const outside = ["外側", (page) => page.mouse.click(900, 700)];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const focus = (selector) => [`フォーカス ${selector}`, (page) => page.locator(selector).focus()];
// 間をゆっくり通って、カードへ移る
const toCard = [
  "カードへ移る",
  async (page) => {
    const { x, y } = await page.evaluate(() => {
      const e = [...document.querySelectorAll("[data-scope=hover-card][data-part=content]")]
        .find((c) => c.dataset.state === "open" || c.matches(":popover-open"));
      const box = e.getBoundingClientRect();
      return { x: box.x + box.width / 2, y: box.y + 6 };
    });
    await page.mouse.move(x, y - 10);
    await page.waitForTimeout(80);
    await page.mouse.move(x, y, { steps: 3 });
  },
];

export const snapshot = () => {
  const label = (e) =>
    e === document.body
      ? "body"
      : e.matches("input")
        ? (e.getAttribute("aria-label") ?? "input")
        : e.matches("[data-part=content]")
          ? `${e.dataset.scope} content`
          : e.textContent.trim().slice(0, 12);
  const shown = [...document.querySelectorAll("[data-part=content]")]
    .filter(
      (e) =>
        e.dataset.state === "open" ||
        e.matches(":popover-open, dialog:not([popover])[open]"),
    )
    .map((e) => {
      const { x, y, width } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + 6);
      return `${e.dataset.scope} ${e.dataset.scope === "hover-card" ? `${Math.round(x)},${Math.round(y)} ` : ""}${e.contains(hit) ? "手前" : "隠れている"}`;
    });
  return [
    `フォーカス ${label(document.activeElement)}`,
    `出ている ${shown.sort()}`,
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

const path = (name) => `/?page=hover-card&case=${name}`;
const select = ["Select", (page) => page.locator("[data-scope=select][data-part=trigger]").click()];
export const scenarios = {
  "マウス 乗せて離れる": {
    path: path("basic"),
    steps: [hover("a"), away, hover("a"), key("Escape"), away, hover("a"), outside],
  },
  "マウス カードへ移る": {
    path: path("basic"),
    steps: [hover("a"), toCard, click("first"), hover("a"), toCard, away],
  },
  "マウス 押す": { path: path("basic"), steps: [hover("a"), click("a"), click("a"), away] },
  "マウス カードの中にフォーカスを置いて閉じる": {
    path: path("basic"),
    steps: [hover("a"), toCard, click("first"), key("Escape"), away, hover("a"), toCard, click("first"), away],
  },
  キーボード: {
    path: path("basic"),
    steps: [focus("input"), key("Tab"), key("Escape"), key("Shift+Tab"), key("Tab"), key("Shift+Tab")],
  },
  "キーボード 先へ進む": {
    path: path("basic"),
    steps: [focus("input"), key("Tab"), key("Tab"), key("Tab"), key("Tab"), key("Shift+Tab")],
  },
  "キーボード カードの中で閉じる": {
    path: path("basic"),
    steps: [focus("input"), key("Tab"), key("Tab"), key("Escape"), key("Tab")],
  },
  並べる: { path: path("group"), steps: [hover("a"), hover("b"), away] },
  制御: {
    path: path("controlled"),
    steps: [focus("input"), key("s"), key("c"), hover("a"), away, key("s"), key("Escape")],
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
  待たない: { path: path("instant"), steps: [hover("a"), away, hover("a")] },
  リンク: { path: path("link"), steps: [hover("a"), away, focus("input"), focus("a"), focus("input")] },
  "中の Select": {
    path: path("select"),
    steps: [hover("a"), toCard, select, ["Vue", (page) => page.getByRole("option", { name: "Vue" }).click()], away],
  },
  "中の Select を Esc で閉じる": {
    path: path("select"),
    steps: [hover("a"), toCard, select, key("Escape"), key("Escape")],
  },
  "中の Tooltip": {
    path: path("tooltip"),
    steps: [hover("a"), toCard, hover("first"), ["待つ", (page) => page.waitForTimeout(200)], key("Escape")],
  },
  "中の Popover を Esc で閉じる": {
    path: path("popover"),
    steps: [focus("main button >> nth=0"), focus("main button >> text=first"), key("Enter"), key("Escape"), key("Escape")],
  },
  "中の Dialog を Esc で閉じる": {
    path: path("dialogInCard"),
    steps: [focus("main button >> nth=0"), focus("main button >> text=first"), key("Enter"), key("Escape")],
  },
  "Dialog の中": {
    path: path("inDialog"),
    steps: [click("open"), hover("a"), toCard, away, hover("a"), key("Escape")],
  },
  "Drawer の中": {
    path: path("inDrawer"),
    steps: [click("open"), hover("a"), toCard, away, hover("a"), key("Escape")],
  },
  ...Object.fromEntries(
    ["top", "left", "right", "right-start", "bottom-end"].map((placement) => [
      `placement ${placement}`,
      { path: `${path("basic")}&placement=${placement}`, steps: [hover("a")] },
    ]),
  ),
};

export const modes = { normal: {}, strict: { query: "&strict" } };

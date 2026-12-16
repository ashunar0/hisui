// 画面より高い Dialog、Drawer、Popover、HoverCard。画面は react/pages/surface-height.tsx（起動は react/serve.sh）
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const shown = (e) => e.checkVisibility();
  const rect = (e) => e.getBoundingClientRect();
  // 端から 3px 内側の 4 点が、その要素の中か
  const front = (e) => {
    const { left, right, top, bottom } = rect(e);
    const points = [[left + 3, top + 3], [right - 3, top + 3], [left + 3, bottom - 3], [right - 3, bottom - 3]];
    return points.filter(([x, y]) => e.contains(document.elementFromPoint(x, y))).length;
  };
  const isSurface = (e) => /^(dialog|drawer|popover|hover-card)$/.test(e.dataset.scope);
  const contents = [...document.querySelectorAll("[data-part=content], [data-scope=toast][data-part=root]")].filter(shown);
  const last = document.querySelector("[data-last]");
  return [
    ...contents.filter(isSurface).map((e) => {
      const { top, bottom } = rect(e);
      return `${e.dataset.scope} ${top >= 0 && bottom <= innerHeight ? "画面の中" : `はみ出す ${Math.round(top)}〜${Math.round(bottom)}`} 位置 ${e.scrollTop > 0 ? "下" : "上"}`;
    }),
    ...contents.filter((e) => !isSurface(e)).map((e) => {
      const trigger = [...document.querySelectorAll(`[data-scope="${e.dataset.scope}"]:is([data-part=control], [data-part=trigger])`)].find(shown);
      const gap = trigger && e.dataset.scope !== "tooltip" ? Math.round(Math.max(rect(e).top - rect(trigger).bottom, rect(trigger).top - rect(e).bottom)) : "-";
      return `${e.dataset.scope} 見えている角 ${front(e)} 間隔 ${gap} 左 ${trigger ? Math.round(rect(e).left - rect(trigger).left) : "-"}`;
    }),
    last && shown(last) ? `最後のボタン ${front(last) ? "見える" : "見えない"}` : "",
    `フォーカス ${document.activeElement.dataset.part ?? document.activeElement.localName}`,
    `log ${(window.log ?? []).join()}`,
    `横スクロール ${contents.filter(isSurface).map((e) => e.scrollWidth > e.clientWidth)}`,
  ].join(" | ");
};

const path = (name, rest = "") => `/?page=surface-height&case=${name}${rest}`;
const key = (name) => [name, (page) => page.keyboard.press(name)];
const size = (height) => [`高さ ${height}`, (page) => page.setViewportSize({ width: 1100, height })];
const wheel = (scope, amount) => [
  `ホイール ${amount}`,
  async (page) => {
    const box = await page.locator(`[data-scope=${scope}][data-part=content]`).first().boundingBox();
    await page.mouse.move(box.x + box.width / 2, Math.max(box.y, 0) + 60);
    await page.mouse.wheel(0, amount);
  },
];
const down = (scope) => wheel(scope, 3000);
const openSurface = ["開く", (page) => page.getByText("open", { exact: true }).click()];
const hover = ["乗せる", (page) => page.getByText("open", { exact: true }).hover()];

export const scenarios = {
  "Dialog 高い": { path: path("dialog"), steps: [down("dialog"), key("Tab"), key("Escape")] },
  "Dialog 低い": { path: path("dialog", "&height=200"), steps: [down("dialog"), size(300), down("dialog")] },
  "Dialog 押して開く": { path: path("dialog", "&closed"), steps: [openSurface, down("dialog"), ["幕", (page) => page.mouse.click(5, 400)]] },
  "Dialog キーボード": { path: path("dialog"), steps: [key("End"), key("Home"), key("PageDown"), key("PageDown"), key("PageDown")] },
  "Dialog 見出しにフォーカス": { path: path("titleFocus"), steps: [openSurface, down("dialog")] },
  "非モーダル 高い": { path: path("nonmodal"), steps: [down("dialog")] },
  "AlertDialog 高い": { path: path("alert"), steps: [down("dialog")] },
  "Drawer 高い": { path: path("drawer"), steps: [down("drawer")] },
  "Drawer 下から 高い": { path: path("drawer", "&bottom"), steps: [down("drawer")] },
  "Command 低い画面": { path: path("command"), steps: [size(320), ["開く", (page) => page.locator("main button").first().click()], key("ArrowUp")] },
  "候補より手前の指定": { path: path("overlap"), steps: [["開く", (page) => page.locator("[data-scope=select][data-part=trigger]").click()]] },
};
for (const top of [0, 300])
  for (const height of [400, 1200]) {
    scenarios[`Popover 上から ${top} 中身 ${height}`] = { path: path("popover", `&top=${top}&height=${height}`), steps: [openSurface, down("popover")] };
    scenarios[`HoverCard 上から ${top} 中身 ${height}`] = { path: path("hover-card", `&top=${top}&height=${height}`), steps: [hover, down("hover-card")] };
  }
scenarios["Popover 矢印"] = { path: path("popover", "&arrow&height=200"), steps: [openSurface] };
scenarios["Popover 矢印 高い"] = { path: path("popover", "&arrow"), steps: [openSurface, down("popover")] };

// 中で開く候補。少し動かしてから開き、開いたまま動かす
const opens = {
  select: (page) => page.locator("[data-scope=select][data-part=trigger]").click(),
  combobox: (page) => page.locator("[data-scope=combobox][data-part=trigger]").click(),
  menu: (page) => page.locator("[data-scope=menu][data-part=trigger], button[aria-haspopup=menu]").first().click(),
  popover: (page) => page.getByText("inner popover").click(),
  date: (page) => page.locator("[data-scope=date-picker][data-part=trigger]").click(),
  color: (page) => page.locator("[data-scope=color-picker][data-part=trigger]").first().click(),
  tooltip: (page) => page.locator("[popover] ~ button, button:has(~ [popover])").first().hover(),
  toast: (page) => page.getByText("toast", { exact: true }).click(),
};
for (const surface of ["dialog", "drawer"])
  for (const [sub, run] of Object.entries(opens))
    scenarios[`${surface} の中の ${sub}`] = {
      path: path(surface, `&sub=${sub}`),
      steps: [wheel(surface, 100), [`${sub} を開く`, run], ...(sub === "tooltip" ? [] : [wheel(surface, 60)])],
    };
// 開くアニメーションの途中で開いた候補も、終わったあとの位置に合うか
for (const surface of ["dialog", "nonmodal", "drawer", "drawer&bottom", "popover&opened"])
  scenarios[`最初から開いている select ${surface}`] = {
    path: path(surface, "&sub=selectOpen&height=300"),
    steps: [],
  };
// 開くアニメーションが終わっても Tooltip が消えず、利用側の onScroll にも届かないこと
for (const surface of ["dialog", "drawer", "popover"])
  for (const delay of [0, 150])
    scenarios[`${surface} 最初のボタンの Tooltip ${delay}`] = {
      path: path(`${surface}Tooltip`, `&delay=${delay}`),
      steps: [["open に移る", (page) => page.getByText("open", { exact: true }).focus()], key("Enter"), ["待つ", (page) => page.waitForTimeout(500)]],
    };
scenarios["途中で押して開く"] = {
  path: path("drawer", "&sub=select&closed"),
  steps: [["開いてすぐ select を押す", (page) => page.evaluate(() => {
    document.querySelector("main button").click();
    return new Promise((done) => setTimeout(() => { document.querySelector("[data-scope=select][data-part=trigger]").click(); done(); }, 60));
  })]],
};
scenarios["Popover の中の select"] = { path: path("popover", "&sub=select&height=300"), steps: [openSurface, ["select を開く", opens.select]] };

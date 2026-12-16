// Carousel の操作。画面は react/pages/carousel.tsx（起動は react/serve.sh）
const settle = (page) => page.waitForTimeout(700);
const step = (name, run) => [
  name,
  async (page) => {
    await run(page);
    await settle(page);
  },
];
const key = (name) => step(name, (page) => page.keyboard.press(name));
const part = (name) =>
  step(name, (page) => page.locator(`[data-part=${name}-trigger]`).click());
// Playwright の click は、aria-disabled のボタンが押せるようになるまで待つ
const press = (name) =>
  step(name, (page) => page.locator(`[data-part=${name}-trigger]`).dispatchEvent("click"));
const dot = (index) =>
  step(`印 ${index}`, (page) => page.locator("[data-part=indicator]").nth(index).click());
const button = (name) =>
  step(name, (page) => page.getByRole("button", { name, exact: true }).click());
const focus = step("スライドにフォーカス", (page) =>
  page.locator("[data-part=item-group]").focus(),
);
const wheel = (x, y) =>
  step(`ホイール ${x},${y}`, async (page) => {
    await page.locator("[data-part=item-group]").hover();
    await page.mouse.wheel(x, y);
    await settle(page);
  });
const wait = (ms) => [`${ms} 待つ`, (page) => page.waitForTimeout(ms)];
const away = ["マウスを外す", (page) => page.mouse.move(1000, 700)];

export const snapshot = () => {
  const find = (name) => document.querySelector(`[data-scope=carousel][data-part=${name}]`);
  const group = find("item-group");
  const box = group.getBoundingClientRect();
  const seen = [...document.querySelectorAll("[data-part=item]")]
    .map((e, i) => [i, e.getBoundingClientRect()])
    .filter(
      ([, r]) =>
        r.right - box.left > 5 && box.right - r.left > 5 && r.bottom - box.top > 5 && box.bottom - r.top > 5,
    )
    .map(([i]) => i);
  const dots = [...document.querySelectorAll("[data-part=indicator]")];
  const focused = document.activeElement;
  return [
    `見えている ${seen}`,
    `表示 ${find("progress-text")?.textContent}`,
    `印 ${dots.findIndex((e) => e.matches("[aria-current=true], [data-current]"))}`,
    `押せない ${["prev", "next"].filter((n) => find(`${n}-trigger`)?.matches(":disabled, [aria-disabled=true]"))}`,
    `再生 ${find("autoplay-trigger")?.getAttribute("aria-label") ?? "-"}`,
    `フォーカス ${focused.dataset.part ?? focused.textContent.slice(0, 6)}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=carousel&case=${name}`;
export const scenarios = {
  ボタン: { path: path("basic"), steps: [part("next"), part("next"), part("prev"), dot(3), dot(0)] },
  連打: {
    path: path("basic"),
    steps: [
      step("3 回", async (page) => {
        for (let i = 0; i < 3; i++) await page.locator("[data-part=next-trigger]").click();
      }),
    ],
  },
  キー: {
    path: path("basic"),
    steps: [focus, key("ArrowRight"), key("ArrowRight"), key("ArrowLeft"), key("End"), key("Home")],
  },
  "端のボタン": {
    path: path("basic"),
    steps: [
      step("次へ にフォーカス", (page) => page.locator("[data-part=next-trigger]").focus()),
      key("Enter"), key("Enter"), key("Enter"), key("Enter"), key("Shift+Tab"),
      step("前へ にフォーカス", (page) => page.locator("[data-part=prev-trigger]").focus()),
      key("Space"), key("Space"), key("Space"), key("Space"),
    ],
  },
  // 変更前は、端でも onClick を呼んだ
  "端で押したときの onClick": { path: path("click"), steps: [press("prev"), press("next"), press("next")] },
  Tab: { path: path("basic"), steps: [["Tab", (page) => page.keyboard.press("Tab")], ["Tab", (page) => page.keyboard.press("Tab")], ["Tab", (page) => page.keyboard.press("Tab")]] },
  スクロール: { path: path("basic"), steps: [wheel(400, 0), part("next"), wheel(-800, 0)] },
  ループ: { path: path("loop"), steps: [part("prev"), part("next")] },
  途中から: { path: path("start"), steps: [part("next")] },
  "2 枚ずつ": { path: path("perPage"), steps: [part("next"), part("next"), part("prev")] },
  縦: { path: path("vertical"), steps: [part("next"), wheel(0, 200), focus, key("ArrowUp")] },
  "右から左": { path: path("rtl"), steps: [part("next"), part("next"), focus, key("ArrowRight"), wheel(-400, 0)] },
  自動再生: {
    path: path("autoplay"),
    steps: [away, wait(1200), part("autoplay"), away, wait(1200), part("autoplay"), away, wait(700), part("next"), wait(1200)],
  },
  "自動再生 重ねる": {
    path: path("autoplay"),
    steps: [["重ねる", (page) => page.locator("[data-part=item-group]").hover()], wait(1500)],
  },
  制御: {
    path: path("controlled"),
    steps: [part("next"), button("set 3"), button("lock"), part("prev"), wheel(-400, 0)],
  },
  大きさ: { path: path("resize"), steps: [button("resize"), button("resize")] },
  Dialog: { path: path("dialog"), steps: [button("open"), part("next")] },
};

export const modes = {
  normal: {},
  strict: { query: "&strict" },
};

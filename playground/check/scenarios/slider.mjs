// Slider の操作。画面は react/pages/slider.tsx（起動は react/serve.sh）
const key = (name) => [name, (page) => page.keyboard.press(name)];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
// つまみの中心が動く範囲（両端から 8px 内側）での割合を、画面の位置にする
const at = async (page, ratio, vertical) => {
  const box = await page.locator("[data-part=control]").first().boundingBox();
  return vertical
    ? [box.x + box.width / 2, box.y + box.height - 8 - (box.height - 16) * ratio]
    : [box.x + 8 + (box.width - 16) * ratio, box.y + box.height / 2];
};
const click = (ratio, vertical) => [
  `${ratio} を押す`,
  async (page) => page.mouse.click(...(await at(page, ratio, vertical))),
];
const drag = (from, to, vertical) => [
  `${from} から ${to} へドラッグ`,
  async (page) => {
    await page.mouse.move(...(await at(page, from, vertical)));
    await page.mouse.down();
    await page.mouse.move(...(await at(page, (from + to) / 2, vertical)));
    await page.mouse.move(...(await at(page, to, vertical)));
    await page.evaluate(() => {
      const shown = document.querySelector("[data-part=dragging-indicator]");
      (window.log ??= []).push(`吹き出し:${shown.checkVisibility()}`);
    });
    await page.mouse.up();
  },
];

export const snapshot = () => {
  const all = (part) => [
    ...document.querySelectorAll(`[data-scope=slider][data-part=${part}]`),
  ];
  // 読み上げる要素は、変更前がつまみ、変更後が input
  const inputs = [...document.querySelectorAll("[role=slider], input[type=range]")];
  const control = all("control")[0]?.getBoundingClientRect();
  const name = (e) =>
    e.getAttribute("aria-label") ??
    (e.getAttribute("aria-labelledby")
      ?.split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ") ||
      [...(e.labels ?? [])].map((l) => l.textContent).join());
  const place = (e) => {
    const box = e.getBoundingClientRect();
    return [
      Math.round(box.x + box.width / 2 - control.x),
      Math.round(box.y + box.height / 2 - control.y),
    ].join(":");
  };
  return [
    `値 ${inputs.map((e) => e.value ?? e.getAttribute("aria-valuenow"))}`,
    `フォーカス ${inputs.indexOf(document.activeElement)}`,
    `名前 ${inputs.map(name)}`,
    `つまみ ${all("thumb").map(place)}`,
    `表示 ${all("value-text").map((e) => e.textContent)}`,
    `目盛り ${all("marker").map((e) => e.dataset.state)}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=slider&case=${name}`;
export const scenarios = {
  キー: {
    path: path("basic"),
    steps: [key("Tab"), key("ArrowRight"), key("ArrowLeft"), key("Home"), key("End")],
  },
  "キー 大きく": { path: path("basic"), steps: [key("Tab"), key("PageUp"), key("PageDown")] },
  押す: { path: path("basic"), steps: [click(0.75), click(0), click(1)] },
  ドラッグ: { path: path("basic"), steps: [drag(0.4, 0.8), drag(0.8, 0.1)] },
  刻み: { path: path("step"), steps: [click(0.75), key("ArrowLeft")] },
  範囲: {
    path: path("range"),
    steps: [click(0.3), click(0.7), drag(0.3, 0.9), drag(0.7, 0.1), key("Tab"), key("Shift+Tab")],
  },
  "範囲 キー": {
    path: path("range"),
    steps: [key("Tab"), key("End"), key("Tab"), key("Home")],
  },
  "範囲 同じ値": { path: path("same"), steps: [drag(0.49, 0.2), drag(0.5, 0.7)] },
  中央: { path: path("center"), steps: [click(0.8)] },
  終わり: { path: path("end"), steps: [click(0.8)] },
  無効: { path: path("disabled"), steps: [key("Tab"), click(0.8)] },
  読み取り専用: { path: path("readonly"), steps: [click(0.8), key("ArrowRight")] },
  縦: { path: path("vertical"), steps: [click(0.8, true), key("ArrowUp"), drag(0.81, 0.2, true)] },
  "縦 範囲": { path: path("verticalRange"), steps: [click(0.3, true), click(0.7, true)] },
  "右から左": { path: path("rtl"), steps: [click(0.7), click(0.3), key("ArrowLeft")] },
  制御: {
    path: path("controlled"),
    steps: [click(0.75), button("set 90"), button("lock"), click(0.2), key("ArrowLeft")],
  },
  "範囲を変える": {
    path: path("scale"),
    steps: [button("max 50"), button("max 100"), button("max 200"), click(0.5)],
  },
  フォーム: { path: path("form"), steps: [button("送信"), click(0.75), button("送信"), button("リセット"), button("送信")] },
  Field: {
    path: path("field"),
    steps: [["ラベル", (page) => page.getByText("明るさ").click()], key("Tab"), key("ArrowRight")],
  },
  Dialog: { path: path("dialog"), steps: [button("open"), click(0.75), key("Escape")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

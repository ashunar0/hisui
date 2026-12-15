// NumberInput の操作。画面は react/pages/number-input.tsx（起動は react/serve.sh）
const key = (name) => [name, (page) => page.keyboard.press(name)];
const type = (text) => [
  `入力 ${text}`,
  async (page) => {
    await page.locator("[data-part=input]").selectText();
    await page.keyboard.insertText(text);
  },
];
const focus = ["入力欄", (page) => page.locator("[data-part=input]").click()];
const blur = ["外をクリック", (page) => page.mouse.click(900, 700)];
const step = (part) => [
  part,
  (page) => page.locator(`[data-part=${part}-trigger]`).click(),
];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const hold = (part, ms) => [
  `長押し ${part}`,
  async (page) => {
    await page.locator(`[data-part=${part}-trigger]`).hover();
    await page.mouse.down();
    await page.waitForTimeout(ms);
    await page.mouse.up();
  },
];
// 変換の途中と確定。変換そのものは動かせないので、ブラウザが出すイベントを順番に出す
const compose = (text) => [
  `変換して確定 ${text}`,
  (page) =>
    page.locator("[data-part=input]").evaluate((input, value) => {
      const set = (v) =>
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set.call(input, v);
      input.focus();
      input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
      set(value);
      input.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", keyCode: 229, isComposing: true, bubbles: true }));
      input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: value }));
    }, text),
];

export const snapshot = () => {
  const input = document.querySelector("[data-scope=number-input][data-part=input]");
  if (!input) return "-";
  const a = (name) => input.getAttribute(name);
  const focused = document.activeElement;
  const off = (part) =>
    document.querySelector(`[data-part=${part}-trigger]`).matches(":disabled");
  return [
    `値 ${input.value}`,
    `フォーカス ${focused === input ? "入力欄" : focused.tagName}`,
    `now ${a("aria-valuenow")}`,
    `role ${a("role")}`,
    `名前 ${[...input.labels].map((l) => l.textContent)}`,
    `押せない ${off("increment")},${off("decrement")}`,
    `invalid ${a("aria-invalid") ?? "-"} required ${input.required} readonly ${input.readOnly} disabled ${input.matches(":disabled")}`,
    `補足 ${a("aria-describedby") ? "あり" : "-"}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=number-input&case=${name}`;
export const scenarios = {
  キー: {
    path: path("basic"),
    steps: [focus, key("ArrowUp"), key("ArrowDown"), key("Shift+ArrowUp"), key("ArrowUp"), key("Home"), key("End")],
  },
  "ホイール": {
    path: path("basic"),
    steps: [focus, ["ホイール", (page) => page.mouse.wheel(0, 100)]],
  },
  ボタン: {
    path: path("basic"),
    steps: [step("increment"), step("increment"), step("decrement"), key("Tab")],
  },
  長押し: {
    path: path("basic"),
    steps: [hold("increment", 900), hold("decrement", 1200), step("increment")],
  },
  "範囲の外": {
    path: path("basic"),
    steps: [focus, type("200"), blur, type("-5"), key("Enter"), type("7"), step("increment")],
  },
  "空から": { path: path("empty"), steps: [step("decrement"), type("12"), key("Tab")] },
  "数字でない文字": {
    path: path("empty"),
    steps: [focus, type("abc"), type("12abc"), type("1e5"), type("1,234"), type("-"), blur],
  },
  全角: { path: path("empty"), steps: [type("１２"), blur, type("－５"), blur] },
  変換: { path: path("empty"), steps: [compose("１２"), blur, compose("ー５"), blur, compose("あ"), blur] },
  小数: {
    path: path("decimal"),
    steps: [focus, key("ArrowUp"), key("ArrowUp"), type("1."), type("1.50"), blur],
  },
  無効: { path: path("disabled"), steps: [key("Tab")] },
  読み取り専用: { path: path("readonly"), steps: [focus, key("ArrowUp"), blur] },
  制御: {
    path: path("controlled"),
    steps: [step("increment"), button("set 50"), step("decrement"), button("lock"), step("increment"), type("7"), blur],
  },
  フォーム: {
    path: path("form"),
    steps: [type("99"), key("Enter"), button("リセット"), button("送信"), type("3"), button("送信")],
  },
  "JS でリセット": {
    path: path("form"),
    steps: [type("7"), ["reset()", (page) => page.evaluate(() => document.querySelector("form").reset())]],
  },
  Field: { path: path("field"), steps: [focus, key("ArrowUp"), ["ラベル", (page) => page.getByText("個数").click()]] },
  "fieldset が無効": { path: path("fieldset"), steps: [key("Tab")] },
  Dialog: {
    path: path("dialog"),
    steps: [button("open"), step("increment"), key("ArrowUp"), key("Escape")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

// Editable の操作。画面は react/pages/editable.tsx（起動は react/serve.sh）
const key = (name) => [name, (page) => page.keyboard.press(name)];
const type = (text) => [`入力 ${text}`, (page) => page.keyboard.type(text)];
const preview = ["表示を押す", (page) => page.locator("[data-part=preview]").click()];
const double = ["表示を 2 回押す", (page) => page.locator("[data-part=preview]").dblclick()];
const part = (name) => [name, (page) => page.locator(`[data-part=${name}-trigger]`).click()];
const outside = ["外をクリック", (page) => page.mouse.click(900, 700)];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
// 変換を確定する Enter。Safari は isComposing が false で、keyCode が 229 になる
const composing = (name, init) => [
  `変換中の ${name}`,
  (page) =>
    page.locator("[data-part=input]").evaluate((input, options) => {
      const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...options });
      input.dispatchEvent(event);
    }, { key: name, ...init }),
];

export const snapshot = () => {
  const find = (name) => document.querySelector(`[data-scope=editable][data-part=${name}]`);
  const shown = (name) => find(name)?.checkVisibility() ?? false;
  const input = find("input");
  const focused = document.activeElement;
  const selected =
    focused === input ? input.value.slice(input.selectionStart, input.selectionEnd) : "-";
  return [
    `編集中 ${shown("input")}`,
    `表示 ${shown("preview") ? find("preview").textContent : "-"}`,
    `値 ${input?.value}`,
    `フォーカス ${focused.dataset.part ?? focused.tagName}`,
    `選択 ${selected}`,
    `ボタン ${["edit", "submit", "cancel"].filter((n) => shown(`${n}-trigger`))}`,
    `invalid ${input?.getAttribute("aria-invalid") ?? "-"}`,
    `Dialog ${document.querySelector("dialog")?.open ?? "-"}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=editable&case=${name}`;
export const scenarios = {
  "Enter で確定": { path: path("basic"), steps: [preview, type("xyz"), key("Enter")] },
  "Esc で取り消し": { path: path("basic"), steps: [preview, type("xyz"), key("Escape")] },
  "空から取り消し": { path: path("empty"), steps: [preview, type("xyz"), key("Escape")] },
  "外で確定": { path: path("basic"), steps: [preview, type("xyz"), outside] },
  "確定ボタン": { path: path("basic"), steps: [part("edit"), type("xyz"), part("submit")] },
  "取り消しボタン": { path: path("basic"), steps: [part("edit"), type("xyz"), part("cancel")] },
  "変換中の Enter": {
    path: path("basic"),
    steps: [
      preview,
      type("xyz"),
      composing("Enter", { isComposing: true, keyCode: 229 }),
      composing("Enter", { isComposing: false, keyCode: 229 }),
      composing("Escape", { isComposing: true, keyCode: 229 }),
      key("Enter"),
    ],
  },
  "Tab で入って抜ける": {
    path: path("basic"),
    steps: [key("Tab"), type("xyz"), key("Tab"), key("Tab"), key("Tab")],
  },
  "ボタンなし": {
    path: path("bare"),
    steps: [key("Tab"), type("xyz"), key("Enter"), key("Enter"), type("q"), key("Escape"), preview, key("Shift+Tab")],
  },
  click: { path: path("click"), steps: [key("Tab"), key("Enter"), type("xyz"), key("Enter"), preview] },
  dblclick: {
    path: path("dblclick"),
    steps: [preview, double, type("xyz"), key("Enter"), key("Space"), key("Escape")],
  },
  "submitMode enter": { path: path("enter"), steps: [preview, type("xyz"), outside] },
  "submitMode blur": { path: path("blur"), steps: [preview, type("xyz"), key("Enter"), outside] },
  ラベル: { path: path("basic"), steps: [["ラベル", (page) => page.getByText("名前").click()]] },
  無効: { path: path("disabled"), steps: [key("Tab")] },
  読み取り専用: { path: path("readonly"), steps: [preview, key("Tab")] },
  "最初から編集": { path: path("open"), steps: [type("xyz"), key("Escape")] },
  制御: { path: path("controlled"), steps: [button("start"), type("xyz"), key("Enter"), button("start"), type("q"), key("Escape")] },
  断る: { path: path("refuse"), steps: [preview, type("x1y2"), key("Enter")] },
  "JS でリセット": {
    path: path("form"),
    steps: [preview, type("xyz"), ["reset()", (page) => page.evaluate(() => document.querySelector("form").reset())]],
  },
  フォーム: {
    path: path("form"),
    steps: [preview, type("xyz"), key("Enter"), button("送信"), button("リセット"), button("送信")],
  },
  "フォーム 必須": {
    path: path("form"),
    steps: [preview, key("Backspace"), key("Enter"), button("送信")],
  },
  Field: { path: path("field"), steps: [preview, type("xyz"), key("Enter")] },
  Dialog: {
    path: path("dialog"),
    steps: [button("open"), preview, type("xyz"), key("Escape"), key("Escape")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

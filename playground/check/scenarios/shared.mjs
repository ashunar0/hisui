// 部品をまたぐ決まり。画面は react/pages/shared.tsx（起動は react/serve.sh）
const button = (name) => [name, (page) => page.getByRole("button", { name, exact: true }).click()];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const wait = (ms) => [`${ms}ms 待つ`, (page) => page.waitForTimeout(ms)];

export const snapshot = () => {
  const focused = document.activeElement;
  return [
    `フォーカス ${focused === document.body ? "body" : focused.getAttribute("aria-label") ?? focused.textContent.slice(0, 8)}`,
    `開いている ${[...document.querySelectorAll("dialog, [popover]")].filter((e) => e.matches(":popover-open, [open]")).length}`,
    `入力 ${[...document.querySelectorAll("main input")].map((e) => (/checkbox|radio/.test(e.type) ? e.checked : e.value))}`,
    `readonly ${[...document.querySelectorAll("[aria-readonly=true]")].map((e) => e.dataset.part)}`,
    `ボタン ${[...document.querySelectorAll("[data-scope=number-input] button, [data-scope=toast] button")].map((e) => e.getAttribute("aria-label"))}`,
    `通知の場所 ${[...document.querySelectorAll("[data-scope=toast][data-part=group]")].map((e) => e.getAttribute("aria-label"))}`,
    ...[...document.querySelectorAll("output")].map((e) => e.textContent),
    ...[...document.querySelectorAll("[data-own]")].map((e) => `class ${e.className}`),
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=shared&case=${name}`;
const text = (name) => [`${name} を押す`, (page) => page.getByText(name, { exact: true }).last().click()];
const readOnly = (name, ...steps) => ({ path: `${path(name)}&readonly`, steps });
export const scenarios = {
  "ref の後片付け": { path: path("refs"), steps: [button("外す")] },
  "asChild の子の preventDefault": {
    path: path("prevented"),
    steps: [button("popover"), button("nonmodal"), button("dialog")],
  },
  "制御しているときのリセット": { path: path("reset"), steps: [button("変える"), button("リセット")] },
  "コピーの表示が戻るときの onStatusChange": {
    path: path("copy"),
    steps: [["コピー", (page) => page.locator("[data-part=trigger]").click()], button("数える"), wait(600)],
  },
  "readOnly の Checkbox": readOnly("checkbox", text("a"), key("Space")),
  "readOnly の Switch": readOnly("switch", text("a"), key("Space")),
  "readOnly の RadioGroup": readOnly("radio", text("b"), key("Space"), key("ArrowDown")),
  "readOnly の SegmentGroup": readOnly("segment", text("b"), key("Space"), key("ArrowDown")),
  "readOnly の RatingGroup": readOnly("rating"),
  "Stepper の中身": { path: path("stepper"), steps: [["増やす", (page) => page.locator("[data-part=increment-trigger]").click()]] },
  "readOnly をやめたあと": {
    path: path("unlock"),
    steps: ["a", "b", "y"].map(text).concat([button("編集")], ["a", "b", "y", "x"].map(text)),
  },
  "Popover の中の Dialog": {
    path: path("dialogInPopover"),
    steps: [button("popover"), button("dialog"), button("外側を閉じる"), button("after")],
  },
  "HoverCard の中の Dialog": {
    path: path("dialogInCard"),
    steps: [
      ["card", (page) => page.getByRole("button", { name: "card", exact: true }).hover()],
      button("dialog"),
      // マウスがウィンドウの外に出る
      ["外に出る", (page) => page.locator("[data-scope=hover-card][data-part=content]").dispatchEvent("pointerout", { pointerType: "mouse", bubbles: true })],
      wait(300),
      button("close"),
      ["外側を押す", (page) => page.mouse.click(900, 700)],
    ],
  },
  "Slot の className": { path: path("slotClass"), steps: [] },
  "無効な Accordion": { path: path("accordion"), steps: [["押す", (page) => page.getByText("a", { exact: true }).click({ force: true })], key("Tab")] },
  Toast: { path: path("toast"), steps: [button("toast")] },
};
// 権限が無くてもコピーできるようにする
const init = () =>
  Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {} } });
export const modes = { normal: { init }, strict: { query: "&strict", init } };

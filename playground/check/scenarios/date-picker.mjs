// DatePicker の操作。画面は react/pages/date-picker.tsx（起動は react/serve.sh）
import { button, click, key, outside } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const active = document.activeElement;
  const content = [...document.querySelectorAll("[data-scope=date-picker][data-part=content]")].find((e) => e.checkVisibility());
  let shown = "閉";
  if (content) {
    const { x, y, width } = content.getBoundingClientRect();
    const view = [...content.querySelectorAll("[data-part=view]")].find((e) => e.checkVisibility());
    const cells = (attribute) => [...view.querySelectorAll(`[data-part=table-cell-trigger][${attribute}]`)].map((e) => e.textContent);
    shown = [
      content.contains(document.elementFromPoint(x + width / 2, y + 20)) ? "手前" : "隠れている",
      view.querySelector("[data-part=view-trigger]").textContent,
      `選択中 ${cells("data-selected")}`,
      `候補 ${cells("data-focus")}`,
      `表 ${[...view.querySelectorAll("[data-part=table]")].length}`,
      `色 ${[...view.querySelectorAll("[data-part=table-cell]")].filter((e) => e.checkVisibility({ visibilityProperty: true }) && getComputedStyle(e).backgroundImage !== "none").map((e) => e.textContent + (getComputedStyle(e).backgroundSize.startsWith("50%") ? "（端）" : ""))}`,
    ].join(" ");
  }
  return [
    `フォーカス ${active.dataset.part ?? active.localName} ${active.dataset.value ?? ""}`,
    shown,
    `入力 ${[...document.querySelectorAll("[data-scope=date-picker][data-part=input]")].map((e) => e.value + (e.disabled ? "（無効）" : "") + (e.readOnly ? "（読み取り）" : ""))}`,
    `dialog ${document.querySelectorAll("dialog[data-scope=dialog][open]").length}`,
    `popover ${document.querySelectorAll("[data-scope=popover]:popover-open").length}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const part = (name) => click(`[data-scope=date-picker][data-part=${name}]:visible`, name);
const cell = (value, options) => [
  `${value} を選ぶ`,
  (page) => page.locator(`[data-part=table-cell-trigger][data-value="${value}"]:visible`).first().click(options),
];
const fill = (text) => [`${text} と入力`, (page) => page.locator("[data-scope=date-picker][data-part=input]").first().fill(text)];
const typed = (text) => [`${text} を打つ`, (page) => page.keyboard.type(text)];
const trigger = part("trigger");
const path = (name) => `/?page=date-picker&case=${name}`;
export const scenarios = {
  マウス: { path: path("basic"), steps: [trigger, cell("2025-03-12"), trigger, outside, trigger, part("next-trigger"), part("prev-trigger"), trigger] },
  キーボード: { path: path("basic"), steps: [trigger, key("ArrowRight"), key("ArrowDown"), key("PageDown"), key("Home"), key("Enter"), trigger, key("Escape")] },
  年と月: { path: path("basic"), steps: [trigger, part("view-trigger"), part("view-trigger"), cell("2024"), cell("5"), cell("2024-05-08")] },
  入力: { path: path("empty"), steps: [fill("04/05/2025"), key("Enter"), trigger, key("Escape"), part("clear-trigger")] },
  // 変更前は 9999 年になる
  "年を 5 桁にして Enter": { path: path("basic"), steps: [part("input"), key("End"), typed("x9"), key("Enter"), trigger] },
  "年を 5 桁にして外に移る": { path: path("basic"), steps: [part("input"), key("End"), typed("9"), key("Tab"), trigger] },
  "空の入力欄で年を 5 桁にする": { path: path("empty"), steps: [fill("04/05/20259"), key("Enter"), fill("04/05/20259"), key("Tab"), trigger] },
  "範囲の 2 つ目で年を 5 桁にする": { path: path("range"), steps: [["2 つ目に入力", (page) => page.locator("[data-scope=date-picker][data-part=input]").nth(1).fill("03/20/20259")], key("Enter"), key("Tab")] },
  候補の日付: { path: path("basic"), steps: [trigger, part("preset-trigger")] },
  範囲: { path: path("range"), steps: [trigger, cell("2025-03-18"), cell("2025-03-21")] },
  範囲を選び直す: { path: path("range"), steps: [trigger, cell("2025-03-18"), ["2025-03-21 に乗せる", (page) => page.locator('[data-part=table-cell-trigger][data-value="2025-03-21"]').hover()], cell("2025-03-18")] },
  "2 か月": { path: path("months"), steps: [trigger, part("next-trigger"), part("prev-trigger"), cell("2025-03-28"), cell("2025-04-10"), trigger, key("ArrowRight"), key("PageDown"), key("Escape")] },
  選べる範囲: { path: path("limited"), steps: [trigger, cell("2025-03-25", { force: true }), cell("2025-03-19")] },
  無効: { path: path("disabled"), steps: [["trigger", (page) => page.locator("[data-scope=date-picker][data-part=trigger]").click({ force: true })], key("Tab")] },
  制御: { path: path("controlled"), steps: [trigger, cell("2025-03-12"), button("lock"), trigger, cell("2025-03-13")] },
  フォーム: { path: path("form"), steps: [trigger, cell("2025-03-12"), button("submit")] },
  // 変更前は、選んだ日付のまま戻らない
  "フォームのリセット": { path: path("form"), steps: [trigger, cell("2025-03-12"), button("reset"), trigger, key("Escape"), fill("04/05/2025"), button("reset"), button("submit"), part("clear-trigger"), button("reset"), button("submit")] },
  "範囲の途中でリセット": { path: path("formRange"), steps: [fill("03/10/2025"), key("Enter"), trigger, key("Escape"), button("reset"), fill("03/12/2025"), key("Enter"), button("reset"), trigger, key("Escape")] },
  "制御のリセット": { path: path("formControlled"), steps: [trigger, cell("2025-03-12"), button("reset")] },
  "Dialog の中": { path: path("inDialog"), steps: [trigger, key("ArrowRight"), key("Escape"), trigger, cell("2025-03-12"), key("Escape")] },
  "Popover の中": { path: path("inPopover"), steps: [button("popover"), trigger, cell("2025-03-12"), trigger, key("Escape"), key("Escape")] },
  // 変更前の DatePicker は Field の値を読まないので、ここから下は違いが出る
  Field: { path: path("field"), steps: [click("[data-scope=field][data-part=label]", "Label"), trigger, cell("2025-03-12")] },
  "Field 無効": { path: path("fieldDisabled"), steps: [key("Tab")] },
  "Field 読み取り": { path: path("fieldReadOnly"), steps: [key("Tab")] },
};

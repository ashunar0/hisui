// ColorPicker の操作。画面は react/pages/color-picker.tsx（起動は react/serve.sh）
import { button, click, key, outside } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const active = document.activeElement;
  const content = [...document.querySelectorAll("[data-scope=color-picker][data-part=content]")].find((e) => e.checkVisibility());
  let shown = "閉";
  if (content) {
    const { x, y, width } = content.getBoundingClientRect();
    shown = [
      content.contains(document.elementFromPoint(x + width / 2, Math.max(y, 0) + 6)) ? "手前" : "隠れている",
      `つまみ ${[...content.querySelectorAll("[role=slider]")].map((e) => e.getAttribute("aria-valuetext"))}`,
      `選択中 ${[...content.querySelectorAll("[data-part=swatch-trigger][data-state=checked]")].map((e) => e.dataset.value)}`,
    ].join(" ");
  }
  return [
    `フォーカス ${active.dataset.part ?? active.localName} ${active.dataset.channel ?? active.dataset.value ?? ""}`,
    shown,
    `値 ${document.querySelector("[data-scope=color-picker][data-part=value-text]")?.textContent}`,
    `入力 ${[...document.querySelectorAll("[data-part=channel-input]")].map((e) => e.value + (e.disabled ? "（無効）" : ""))}`,
    `dialog ${document.querySelectorAll("dialog[data-scope=dialog][open]").length}`,
    `popover ${document.querySelectorAll("[data-scope=popover]:popover-open").length}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const part = (name) => click(`[data-scope=color-picker][data-part=${name}]:visible`, name);
const swatch = (value) => [`${value} を選ぶ`, (page) => page.locator(`[data-part=swatch-trigger][data-value="${value}" i]:visible`).click()];
const at = (name, x, y) => [
  `${name} の ${x},${y}`,
  (page) => page.locator(`[data-part=${name}]:visible`).first().click({ position: { x, y }, force: true }),
];
const fill = (text) => [`${text} と入力`, (page) => page.locator("[data-part=channel-input]").first().fill(text)];
const trigger = part("trigger");
const path = (name) => `/?page=color-picker&case=${name}`;
export const scenarios = {
  マウス: { path: path("basic"), steps: [trigger, at("area", 60, 40), at("channel-slider-track", 100, 5), swatch("#EF4444"), outside, trigger, trigger] },
  キーボード: { path: path("basic"), steps: [trigger, key("ArrowRight"), key("ArrowUp"), key("Tab"), key("ArrowRight"), key("End"), key("Escape")] },
  入力: { path: path("basic"), steps: [fill("#ff0000"), key("Enter"), key("Tab")] },
  // 変更前は、どちらの外し方でも onValueChangeEnd が呼ばれる
  "変えずに外す": { path: path("basic"), steps: [part("channel-input"), key("Tab"), part("channel-input"), outside, fill("#ff0000"), key("Enter"), key("Tab"), fill("zzz"), key("Tab"), fill("#0000ff"), key("Tab")] },
  "開いたまま変えずに外す": { path: path("basic"), steps: [trigger, part("format-trigger"), part("channel-input"), key("Tab"), trigger] },
  書式: { path: path("basic"), steps: [trigger, part("format-trigger"), part("format-trigger")] },
  無効: { path: path("disabled"), steps: [["trigger", (page) => page.locator("[data-scope=color-picker][data-part=trigger]").click({ force: true })], key("Tab")] },
  制御: { path: path("controlled"), steps: [trigger, swatch("#EF4444"), key("Escape"), button("lock"), trigger, swatch("#F8FAFC")] },
  フォーム: { path: path("form"), steps: [trigger, swatch("#EF4444"), key("Escape"), button("submit")] },
  Field: { path: path("field"), steps: [click("[data-scope=field][data-part=label]", "Label"), trigger, swatch("#EF4444")] },
  "Field 無効": { path: path("fieldDisabled"), steps: [key("Tab")] },
  "Dialog の中": { path: path("inDialog"), steps: [trigger, swatch("#EF4444"), key("Escape"), trigger, key("Escape"), key("Escape")] },
  "Popover の中": { path: path("inPopover"), steps: [button("popover"), trigger, swatch("#EF4444"), key("Escape"), key("Escape")] },
};

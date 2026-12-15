// TreeView の操作。画面は react/pages/tree-view.tsx（起動は react/serve.sh）
import { button, key, type } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const name = (e) => `${e.dataset.part ?? e.localName} ${e.dataset.value ?? ""}`;
  const rows = [...document.querySelectorAll("[data-part=item], [data-part=branch-control]")]
    .filter((e) => e.checkVisibility())
    .map((e) => {
      const box = e.querySelector("[data-part=node-checkbox]");
      return (
        e.dataset.value +
        (e.hasAttribute("data-selected") ? "*" : "") +
        (e.dataset.state === "open" ? "▼" : "") +
        (box ? `[${box.dataset.state}]` : "")
      );
    });
  const input = [...document.querySelectorAll("[data-part=node-rename-input]")].filter((e) => e.checkVisibility());
  return [
    `フォーカス ${name(document.activeElement)}`,
    `行 ${rows.join(" ")}`,
    `変更中 ${input.map((e) => e.value)}`,
    `dialog ${document.querySelectorAll("dialog[open]").length}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const row = (value, options) => [
  `${value} をクリック`,
  (page) => page.locator(`:is([data-part=item], [data-part=branch-control])[data-value="${value}"]`).click(options),
];
const check = (value) => [
  `${value} のチェック`,
  (page) => page.locator(`:is([data-part=item], [data-part=branch-control])[data-value="${value}"] [data-part=node-checkbox]`).click(),
];
const path = (name) => `/?page=tree-view&case=${name}`;
export const scenarios = {
  マウス: { path: path("basic"), steps: [row("apple"), row("meat"), row("beef"), row("fruit"), row("nothing", { force: true }), row("water")] },
  キーボード: { path: path("basic"), steps: [row("apple"), key("ArrowDown"), key("ArrowDown"), key("ArrowRight"), key("ArrowRight"), key("Enter"), key("ArrowLeft"), key("ArrowLeft"), key("End"), key("Home"), type("w"), key("Space"), key("Tab")] },
  複数: { path: path("multiple"), steps: [row("apple"), row("banana", { modifiers: ["ControlOrMeta"] }), row("water", { modifiers: ["Shift"] })] },
  チェック: { path: path("checkbox"), steps: [check("banana"), check("fruit"), check("fruit"), check("meat"), check("water")] },
  名前の変更: { path: path("rename"), steps: [row("apple"), key("F2"), type("x"), key("Escape"), key("F2"), key("Enter")] },
  制御: { path: path("controlled"), steps: [row("banana"), button("lock"), row("water")] },
  "Dialog の中": { path: path("inDialog"), steps: [row("apple"), key("ArrowDown"), row("meat"), key("Escape")] },
};

// Context の中に並べたボタンと入力欄の操作。画面は react/pages/context.tsx（起動は react/serve.sh）
import { button, click, key, type } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const active = document.activeElement;
  return [
    `フォーカス ${active.dataset.part ?? active.getAttribute("aria-label") ?? active.localName}`,
    `表示 ${document.querySelector("output").textContent}`,
    `項目 ${[...document.querySelectorAll("[data-part=item]")].filter((e) => e.checkVisibility()).map((e) => e.textContent)}`,
    `memo ${document.querySelector("[aria-label=memo]").value}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=context&case=${name}`;
const part = (name) => click(`[data-part=${name}]:visible`, name);
const item = click("[data-part=item]:visible", "項目");
// 開いたまま、Context の中のボタンと入力欄を押す
const inside = (open) => [open, button("one"), open, button("two"), open, click("[aria-label=memo]", "memo"), type("ab")];
export const scenarios = {
  Menu: { path: path("menu"), steps: [...inside(part("trigger")), part("trigger"), key("ArrowDown")] },
  Listbox: { path: path("listbox"), steps: [...inside(item), item] },
  Select: { path: path("select"), steps: [...inside(part("trigger")), part("trigger"), item, item] },
  Combobox: { path: path("combobox"), steps: [...inside(part("trigger")), part("trigger"), item, item] },
};

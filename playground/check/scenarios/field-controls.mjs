// Field のラベルとエラー文の結び付き。画面は react/pages/field-controls.tsx（起動は react/serve.sh）
import { click, key } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const label = (e) => (e === document.body ? "body" : `${e.dataset.part ?? e.localName} ${e.dataset.channel ?? e.dataset.index ?? ""}`.trim());
  const textOf = (ids) => (ids ?? "").split(" ").map((id) => {
    const e = document.getElementById(id);
    return e?.getAttribute("aria-label") ?? e?.textContent ?? "";
  }).filter(Boolean).join(" ");
  // Tab で止まる、実際に操作する要素
  const controls = [...document.querySelectorAll("main :is(input, button)")].filter((e) => e.tabIndex >= 0 && e.checkVisibility());
  const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
  return [
    `フォーカス ${label(document.activeElement)}`,
    ...controls.map((e) => [
      label(e),
      `名前「${textOf(e.getAttribute("aria-labelledby")) || e.getAttribute("aria-label") || e.labels?.[0]?.textContent || ""}」`,
      `説明「${textOf(e.getAttribute("aria-describedby"))}」`,
      `invalid ${e.getAttribute("aria-invalid")}`,
    ].join(" ")),
    `開いている ${document.querySelectorAll("[data-part=content][data-state=open]").length}`,
    `重複した id ${ids.filter((id, i) => ids.indexOf(id) !== i)}`,
  ].join(" | ");
};

const onLabel = click("[data-scope=field][data-part=label]", "Label");
export const scenarios = {};
for (const name of ["select", "selectOnly", "combobox", "tags", "color", "colorTrigger", "date"]) {
  const path = `/?page=field-controls&case=${name}`;
  scenarios[name] = { path, steps: [onLabel, key("Tab")] };
  scenarios[`${name} エラーなし`] = { path: `${path}&valid`, steps: [onLabel] };
  scenarios[`${name} 無効`] = { path: `${path}&disabled`, steps: [["Label", (page) => page.locator("[data-scope=field][data-part=label]").click({ force: true })]] };
}

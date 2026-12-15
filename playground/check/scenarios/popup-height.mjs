// 浮く面の高さ。画面は react/pages/popup-height.tsx（起動は react/serve.sh）
import { key } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const content = [...document.querySelectorAll("[data-part=content]")].findLast((e) => e.dataset.scope !== "dialog" && e.checkVisibility());
  if (!content) return "閉";
  const { top, bottom } = content.getBoundingClientRect();
  const active = content.querySelector("[data-highlighted]");
  const box = active?.getBoundingClientRect();
  return [
    top >= 0 && bottom <= innerHeight ? "画面の中" : `はみ出す ${Math.round(top)}〜${Math.round(bottom)} / ${innerHeight}`,
    content.scrollHeight > content.clientHeight ? `スクロール ${getComputedStyle(content).overflowY}` : "全部見える",
    content.scrollWidth > content.clientWidth ? "横にはみ出す" : "",
    active ? `候補 ${active.textContent} ${box.top >= top && box.bottom <= bottom ? "見える" : "見えない"}` : "",
  ].join(" ");
};

const open = (scope) => ["開く", (page) => page.locator(`[data-scope=${scope}][data-part=trigger]`).click()];
const size = (height) => [`高さ ${height}`, (page) => page.setViewportSize({ width: 1100, height })];
export const scenarios = {};
for (const scope of ["menu", "select", "combobox", "date-picker", "color-picker"])
  for (const [height, top] of [[800, 0], [800, 300], [320, 0], [320, 100]])
    scenarios[`${scope} 高さ ${height} 上から ${top}`] = {
      path: `/?page=popup-height&case=${scope}&top=${top}`,
      steps: [size(height), open(scope), ...(["menu", "select", "combobox"].includes(scope) ? [key("ArrowUp"), key("ArrowUp")] : [])],
    };
scenarios["menu 項目が少ない"] = { path: "/?page=popup-height&case=menu&count=8", steps: [open("menu")] };
// 矢印は面の外に描くので、切り取らない
scenarios["menu 矢印"] = { path: "/?page=popup-height&case=menuArrow&count=3", steps: [open("menu")] };
scenarios["サブメニュー"] = { path: "/?page=popup-height&case=menuSub&top=100", steps: [size(320), open("menu"), key("ArrowDown"), key("ArrowRight"), key("ArrowUp")] };
scenarios["select 項目が少ない"] = { path: "/?page=popup-height&case=select&count=3", steps: [open("select")] };
scenarios["select 開いたまま画面を低くする"] = { path: "/?page=popup-height&case=select", steps: [open("select"), size(300), size(800)] };
scenarios["Dialog の中の select"] = { path: "/?page=popup-height&case=inDialog", steps: [size(400), open("select")] };

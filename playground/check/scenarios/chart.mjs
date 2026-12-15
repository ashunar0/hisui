// Chart のツールチップ。画面は react/pages/chart.tsx（起動は react/serve.sh）
import { key } from "../list-snapshot.mjs";
export const modes = { normal: {}, strict: { query: "&strict" } };

export const snapshot = () => {
  const tooltip = document.querySelector(".recharts-tooltip-wrapper");
  const root = document.querySelector("main > div");
  const { width, height } = root.getBoundingClientRect();
  return [
    `大きさ ${Math.round(width)}x${Math.round(height)}`,
    `ツールチップ ${tooltip && getComputedStyle(tooltip).visibility} ${tooltip?.textContent}`,
  ].join(" | ");
};

const at = (x) => [`${x} に移動`, (page) => page.mouse.move(x, 200)];
const out = ["外に移動", (page) => page.mouse.move(1, 790)];
const path = (name) => `/?page=chart&case=${name}`;
export const scenarios = {
  area: { path: path("area"), steps: [at(200), at(900), out, key("Tab"), key("ArrowRight")] },
  line: { path: path("line"), steps: [at(200), at(900), out, key("Tab"), key("ArrowRight")] },
  bar: { path: path("bar"), steps: [at(200), at(900), out] },
  pie: { path: path("pie"), steps: [at(80), out] },
};

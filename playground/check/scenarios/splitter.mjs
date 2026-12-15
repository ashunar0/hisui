// Splitter の操作。画面は react/pages/splitter.tsx（起動は react/serve.sh）
import { button, key } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () =>
  [
    `フォーカス ${document.activeElement.dataset.part ?? document.activeElement.localName} ${document.activeElement.dataset.id ?? ""}`,
    `大きさ ${[...document.querySelectorAll("[data-part=panel]")].map((e) => `${e.dataset.id}:${Math.round(e.offsetWidth)}x${Math.round(e.offsetHeight)}`)}`,
    `線 ${[...document.querySelectorAll("[data-part=resize-trigger]")].map((e) => `${e.offsetWidth}x${e.offsetHeight} ${getComputedStyle(e).cursor}`)}`,
    `つまみ ${[...document.querySelectorAll("[data-part=resize-trigger-indicator]")].map((e) => Math.round(getComputedStyle(e).opacity))}`,
    `dialog ${document.querySelectorAll("dialog[open]").length}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");

const bar = (page, id) => page.locator(`[data-part=resize-trigger][data-id="${id}"]`).boundingBox();
const center = ({ x, y, width, height }) => [x + width / 2, y + height / 2];
const hover = (id = "a:b") => [`${id} に乗せる`, async (page) => page.mouse.move(...center(await bar(page, id)))];
const drag = (dx, dy, id = "a:b") => [
  `${id} を ${dx},${dy} 動かす`,
  async (page) => {
    const [x, y] = center(await bar(page, id));
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 8 });
    await page.mouse.up();
  },
];
const away = ["離れる", (page) => page.mouse.move(5, 700)];
const path = (name) => `/?page=splitter&case=${name}`;
export const scenarios = {
  マウス: { path: path("basic"), steps: [hover(), drag(80, 0), away, drag(-400, 0), drag(600, 0)] },
  キーボード: { path: path("basic"), steps: [key("Tab"), key("Tab"), key("ArrowLeft"), key("ArrowRight"), key("ArrowRight"), key("Home"), key("End"), key("Enter")] },
  縦: { path: path("vertical"), steps: [hover(), drag(0, 40), away, key("ArrowUp")] },
  無効: { path: path("disabled"), steps: [drag(80, 0), key("Tab")] },
  制御: { path: path("controlled"), steps: [drag(50, 0), button("lock"), drag(50, 0)] },
  入れ子: { path: path("nested"), steps: [hover("c:d"), drag(0, 30, "c:d"), drag(40, 0)] },
  "Dialog の中": { path: path("inDialog"), steps: [drag(60, 0), key("ArrowLeft"), key("Escape")] },
};

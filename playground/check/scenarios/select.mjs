// Select の操作。画面は react/pages/select.tsx（起動は react/serve.sh）
import { button, click, focus, key, option, outside } from "../list-snapshot.mjs";
export { modes, snapshot } from "../list-snapshot.mjs";

const trigger = click("[data-scope=select][data-part=trigger]", "trigger");
const onTrigger = focus("[data-scope=select][data-part=trigger]");
const clear = click("[data-scope=select][data-part=clear-trigger]", "× ボタン");
const nested = [
  "ボタンの入れ子",
  async (page) => {
    if (await page.locator("button button").count()) throw new Error("button の中に button がある");
    const [box, inner] = await Promise.all(["trigger", "clear-trigger"].map((part) => page.locator(`[data-scope=select][data-part=${part}]`).boundingBox()));
    if (inner.x + inner.width > box.x + box.width) throw new Error("× が枠の外にある");
  },
];
const path = (name) => `/?page=select&case=${name}`;
export const scenarios = {
  キーボード: { path: path("basic"), steps: [onTrigger, key("Enter"), key("ArrowDown"), key("ArrowDown"), key("Enter"), key("Enter"), key("End"), key("Escape"), key("b"), key("Enter"), key("Tab")] },
  マウス: { path: path("basic"), steps: [trigger, option("Banana"), trigger, outside, trigger, trigger] },
  "無効な項目": { path: path("basic"), steps: [trigger, option("Cherry", { force: true })] },
  複数: { path: path("multiple"), steps: [trigger, option("Banana"), option("Apple"), key("Escape")] },
  無効: { path: path("disabled"), steps: [["trigger", (page) => page.locator("[data-scope=select][data-part=trigger]").click({ force: true })], key("Tab")] },
  クリア: { path: path("selected"), steps: [clear, trigger, option("Date"), clear] },
  // ボタンの中にボタンが無いこと。React の警告ではなく、HTML を直接見る
  "Clearable のデモ": { path: path("clearable"), steps: [trigger, option("Vue"), nested, clear, trigger, option("Solid"), key("Tab"), key("Enter"), outside] },
  制御: { path: path("controlled"), steps: [trigger, option("Banana"), button("lock"), trigger, option("Date")] },
  フォーム: { path: path("form"), steps: [trigger, option("Banana"), button("submit")] },
  Field: { path: path("field"), steps: [click("label >> nth=0", "Label"), trigger, option("Date")] },
  "Dialog の中": { path: path("inDialog"), steps: [trigger, key("ArrowDown"), key("Escape"), trigger, option("Date"), key("Escape")] },
  "Popover の中": { path: path("inPopover"), steps: [button("popover"), trigger, option("Date"), trigger, key("Escape"), key("Escape")] },
};

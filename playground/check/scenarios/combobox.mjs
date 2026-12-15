// Combobox の操作。画面は react/pages/combobox.tsx（起動は react/serve.sh）
import { button, click, key, option, outside, type } from "../list-snapshot.mjs";
export { modes, snapshot } from "../list-snapshot.mjs";

const input = click("[data-scope=combobox][data-part=input]", "入力欄");
const trigger = click("[data-scope=combobox][data-part=trigger]", "trigger");
const clear = click("[data-scope=combobox][data-part=clear-trigger]", "× ボタン");
const path = (name) => `/?page=combobox&case=${name}`;
export const scenarios = {
  キーボード: { path: path("basic"), steps: [key("Tab"), type("a"), key("ArrowDown"), key("ArrowDown"), key("Enter"), key("ArrowDown"), key("Escape"), key("Escape"), key("Tab")] },
  マウス: { path: path("basic"), steps: [trigger, option("Banana"), trigger, outside, trigger, trigger] },
  "候補なし": { path: path("basic"), steps: [input, type("zzz"), key("Enter"), outside] },
  "無効な項目": { path: path("basic"), steps: [trigger, option("Cherry", { force: true })] },
  複数: { path: path("multiple"), steps: [trigger, option("Banana"), option("Apple"), key("Escape")] },
  無効: { path: path("disabled"), steps: [["入力欄", (page) => page.locator("[data-scope=combobox][data-part=input]").click({ force: true })], key("Tab")] },
  クリア: { path: path("selected"), steps: [clear, trigger, option("Date"), clear] },
  制御: { path: path("controlled"), steps: [trigger, option("Banana"), button("lock"), clear, key("Escape")] },
  Field: { path: path("field"), steps: [click("label >> nth=0", "Label"), type("d"), key("ArrowDown"), key("Enter")] },
  "Dialog の中": { path: path("inDialog"), steps: [input, type("a"), key("Escape"), trigger, option("Date"), key("Escape")] },
  "Popover の中": { path: path("inPopover"), steps: [button("popover"), trigger, option("Date"), trigger, key("Escape"), key("Escape")] },
};

// Select の操作。画面は react/pages/select.tsx（起動は react/serve.sh）
import { button, click, focus, key, option, outside } from "../list-snapshot.mjs";
export { modes, snapshot } from "../list-snapshot.mjs";

const trigger = click("[data-scope=select][data-part=trigger]", "trigger");
const onTrigger = focus("[data-scope=select][data-part=trigger]");
const clear = click("[data-scope=select][data-part=clear-trigger]", "× ボタン");
const path = (name) => `/?page=select&case=${name}`;
export const scenarios = {
  キーボード: { path: path("basic"), steps: [onTrigger, key("Enter"), key("ArrowDown"), key("ArrowDown"), key("Enter"), key("Enter"), key("End"), key("Escape"), key("b"), key("Enter"), key("Tab")] },
  マウス: { path: path("basic"), steps: [trigger, option("Banana"), trigger, outside, trigger, trigger] },
  "無効な項目": { path: path("basic"), steps: [trigger, option("Cherry", { force: true })] },
  複数: { path: path("multiple"), steps: [trigger, option("Banana"), option("Apple"), key("Escape")] },
  無効: { path: path("disabled"), steps: [["trigger", (page) => page.locator("[data-scope=select][data-part=trigger]").click({ force: true })], key("Tab")] },
  クリア: { path: path("selected"), steps: [clear, trigger, option("Date"), clear] },
  制御: { path: path("controlled"), steps: [trigger, option("Banana"), button("lock"), trigger, option("Date")] },
  フォーム: { path: path("form"), steps: [trigger, option("Banana"), button("submit")] },
  Field: { path: path("field"), steps: [click("label >> nth=0", "Label"), trigger, option("Date")] },
  "Dialog の中": { path: path("inDialog"), steps: [trigger, key("ArrowDown"), key("Escape"), trigger, option("Date"), key("Escape")] },
  "Popover の中": { path: path("inPopover"), steps: [button("popover"), trigger, option("Date"), trigger, key("Escape"), key("Escape")] },
};

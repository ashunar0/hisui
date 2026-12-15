// TagsInput の操作。画面は react/pages/tags-input.tsx（起動は react/serve.sh）
import { button, click, key, outside, type } from "../list-snapshot.mjs";
export { modes, snapshot } from "../list-snapshot.mjs";

const input = click("[data-scope=tags-input][data-part=input]", "入力欄");
const remove = click("[data-part=item-delete-trigger]", "削除ボタン");
const clear = click("[data-scope=tags-input][data-part=clear-trigger]", "clear");
const path = (name) => `/?page=tags-input&case=${name}`;
export const scenarios = {
  キーボード: { path: path("basic"), steps: [key("Tab"), type("cherry"), key("Enter"), key("ArrowLeft"), key("ArrowLeft"), key("Delete"), key("Backspace"), key("Backspace"), key("Tab"), key("Enter")] },
  マウス: { path: path("basic"), steps: [click("[data-part=item-text]", "タグ"), remove, remove, input, type("x,"), outside] },
  編集: { path: path("basic"), steps: [["ダブルクリック", (page) => page.locator("[data-part=item-text]").first().dblclick()], type("z"), key("Enter"), key("Enter"), key("Escape")] },
  全削除: { path: path("basic"), steps: [clear, type("q"), key("Enter")] },
  上限: { path: path("max"), steps: [input, type("c"), key("Enter"), type("d"), key("Enter"), remove] },
  無効: { path: path("disabled"), steps: [["削除ボタン", (page) => page.locator("[data-part=item-delete-trigger]").first().click({ force: true })], key("Tab")] },
  読み取り専用: { path: path("readOnly"), steps: [key("Tab"), key("Tab"), remove] },
  制御: { path: path("controlled"), steps: [input, type("b"), key("Enter"), button("lock"), remove] },
  Field: { path: path("field"), steps: [click("label >> nth=0", "Label"), remove, type("d"), key("Enter")] },
  "Dialog の中": { path: path("inDialog"), steps: [input, type("d"), key("Enter"), remove, key("Escape")] },
  "Popover の中": { path: path("inPopover"), steps: [button("popover"), type("d"), key("Enter"), remove, key("Escape")] },
};

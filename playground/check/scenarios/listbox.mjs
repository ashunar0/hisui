// Listbox の操作。画面は react/pages/listbox.tsx（起動は react/serve.sh）
import { button, click, key, option, type } from "../list-snapshot.mjs";
export { modes, snapshot } from "../list-snapshot.mjs";

const content = click("[role=listbox]", "一覧");
const input = click("[data-part=input]", "入力欄");
const path = (name) => `/?page=listbox&case=${name}`;
export const scenarios = {
  キーボード: { path: path("basic"), steps: [key("Tab"), key("ArrowDown"), key("ArrowDown"), key("Enter"), key("Home"), key("End"), key("b"), key("Enter"), key("Escape")] },
  マウス: { path: path("basic"), steps: [option("Banana"), option("Date"), option("Date")] },
  "無効な項目": { path: path("basic"), steps: [option("Cherry", { force: true })] },
  複数: { path: path("multiple"), steps: [option("Banana"), option("Apple"), key("ArrowDown"), key("Enter")] },
  無効: { path: path("disabled"), steps: [option("Banana", { force: true }), key("Tab")] },
  絞り込み: { path: path("filter"), steps: [input, type("an"), key("ArrowDown"), key("Enter"), type("x")] },
  制御: { path: path("controlled"), steps: [option("Banana"), button("lock"), option("Date")] },
  "Dialog の中": { path: path("inDialog"), steps: [content, input, type("da"), option("Date"), key("Escape")] },
};

// 操作したあとに親を描き直しても、入力と選択が残るか。フォームで送る値も見る。画面は react/pages/rerender.tsx
import { click, key, option, type } from "../list-snapshot.mjs";
export { modes } from "../list-snapshot.mjs";

export const snapshot = () => {
  const form = document.querySelector("form");
  return [
    // 未選択の Select は、リセットのあと、React 版では項目ごと送られず、Hono 版では空文字が送られる
    `送る値 ${[...new FormData(form)].filter(([, value]) => value !== "").map(([name, value]) => `${name}=${value.name ?? value}`)}`,
    `select ${[...form.querySelectorAll("select")].map((e) => [...e.selectedOptions].map((o) => o.value).join("+"))}`,
    `入力 ${[...form.querySelectorAll("input:not([hidden])")].map((e) => (e.matches("[type=radio],[type=checkbox]") ? e.checked : e.value))}`,
    `表示 ${[...form.querySelectorAll("[data-part=value-text],[data-part=preview],[data-part=item-text]")].filter((e) => e.checkVisibility()).map((e) => e.textContent)}`,
    `class ${[...form.querySelectorAll("[class*=outer]")].map((e) => [...e.classList].sort().join("+"))}`,
  ].join(" | ");
};

const rerender = ["描き直し", (page) => page.evaluate(() => document.getElementById("rerender").click())];
const reset = ["リセット", (page) => page.evaluate(() => document.querySelector("form").reset())];
const part = (name) => click(`[data-part=${name}]:visible`, name);
const file = ["ファイル", (page) => page.locator("[type=file]").setInputFiles({ name: "a.txt", mimeType: "text/plain", buffer: Buffer.from("a") })];
const format = ["書式", (page) => page.locator("[data-part=format-select]").selectOption("hsla")];
const native = ["cherry を選ぶ", (page) => page.locator("select").selectOption("cherry")];

const path = (name) => `/?page=rerender&case=${name}`;
const scenario = (name, ...steps) => ({
  path: path(name),
  steps: [rerender, ...steps, rerender, rerender, reset, rerender, ...steps, rerender],
});
export const scenarios = {
  "asChild の class": { path: path("asChild"), steps: [rerender, rerender] },
  Select: scenario("select", part("trigger"), option("cherry")),
  "Select 初期値": scenario("selectDefault", part("trigger"), option("cherry")),
  "Select 複数": scenario("selectMultiple", part("trigger"), option("cherry"), key("Escape")),
  Combobox: scenario("combobox", part("trigger"), option("cherry")),
  "Field.Select": scenario("fieldSelect", native),
  "Field.Input": scenario("fieldInput", click("input"), type("ab"), click("textarea"), type("cd")),
  "Checkbox と Switch": scenario("checkbox", click("input >> nth=0"), click("input >> nth=1")),
  RadioGroup: scenario("radioGroup", click("text=cherry")),
  SegmentGroup: scenario("segmentGroup", click("text=cherry")),
  RatingGroup: scenario("ratingGroup", click("input >> nth=2")),
  NumberInput: scenario("numberInput", part("increment-trigger")),
  PasswordInput: scenario("passwordInput", click("input"), type("ab"), click("form button")),
  PinInput: scenario("pinInput", click("input"), type("12")),
  Slider: scenario("slider", ["つまみ", (page) => page.locator("[type=range]").focus()], key("ArrowRight")),
  Editable: scenario("editable", part("preview"), type("xyz"), key("Enter")),
  FileUpload: scenario("fileUpload", file),
  TagsInput: scenario("tagsInput", click("input:not([hidden])"), type("b"), key("Enter")),
  // Zag.js の DatePicker は、フォームのリセットで戻らない
  DatePicker: { path: path("datePicker"), steps: [click("[data-part=input]"), type("12/15/2026"), key("Enter"), rerender, rerender] },
  // リセットすると、React 版の FormatSelect は、実際の書式と違う表示になる
  ColorPicker: { path: path("colorPicker"), steps: [rerender, format, rerender, rerender] },
};

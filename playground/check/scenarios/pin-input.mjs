// PinInput の操作。画面は react/pages/pin-input.tsx（起動は react/serve.sh）
// 変更前は 1 桁に 1 つの入力欄、変更後は全体で 1 つの入力欄。snapshot でマスの見え方にそろえて比べる
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const type = (text) => [
  `「${text}」を入力`,
  (page) => page.keyboard.type(text, { delay: 40 }),
];
// index 番目のマスの真ん中を押す
const cell = (index) => [
  `${index + 1} マス目を押す`,
  async (page) => {
    const { x, y, height } = await page
      .locator("[data-scope=pin-input][data-part=control]")
      .boundingBox();
    await page.mouse.click(x + 48 * index + 20, y + height / 2);
  },
];
const paste = (text) => [
  `「${text}」を貼り付け`,
  async (page) => {
    // 別の入力欄でコピーしてから、元の場所に貼る
    await page.evaluate((text) => {
      const back = document.activeElement;
      const area = document.createElement("textarea");
      (back.closest("dialog") ?? document.body).append(area);
      area.value = text;
      area.select();
      window.back = back;
      window.area = area;
    }, text);
    await page.keyboard.press("ControlOrMeta+c");
    await page.evaluate(() => {
      window.back.focus();
      window.area.remove();
    });
    await page.keyboard.press("ControlOrMeta+v");
  },
];
const label = (text) => [
  `「${text}」を押す`,
  (page) => page.getByText(text, { exact: true }).click(),
];

export const snapshot = () => {
  const control = document.querySelector(
    "[data-scope=pin-input][data-part=control]",
  );
  if (!control) return "閉じている";
  const cells = [...control.querySelectorAll("[data-part=cell]")];
  const inputs = [...control.querySelectorAll("input")];
  const focused = control.contains(document.activeElement);
  const values = cells.length
    ? cells.map((e) => e.textContent)
    : inputs.map((e) => (e.type === "password" ? "•".repeat(e.value.length) : e.value));
  const active = cells.length
    ? cells.flatMap((e, i) => (e.hasAttribute("data-active") ? [i + 1] : []))
    : [inputs.indexOf(document.activeElement) + 1];
  return [
    `マス ${values.map((v) => v || "_").join("")}`,
    `今 ${focused ? active : "-"}`,
    // 変更前は、Field の Label と必須のエラーで、見えない入力欄にフォーカスが移った
    `フォーカス ${focused ? "入力欄" : document.activeElement === document.body ? "body" : document.activeElement.textContent.trim().slice(0, 8)}`,
    `エラー ${inputs[0].getAttribute("aria-invalid")} 無効 ${inputs[0].disabled}`,
    // 全桁ある値を別の値に変えたとき、変更前は onValueComplete を呼ばなかったので、最初の 1 回だけを見る
    `log ${(window.log ?? []).filter((text, i, all) => !text.startsWith("complete") || all.findIndex((t) => t.startsWith("complete")) === i)}`,
  ].join(" | ");
};

const path = (name) => `/?page=pin-input&case=${name}`;
export const scenarios = {
  入力: {
    path: path("basic"),
    steps: [key("Tab"), type("12"), key("Backspace"), type("2345"), key("Tab"), key("Shift+Tab"), key("Backspace"), key("Backspace")],
  },
  移動: {
    path: path("filled"),
    steps: [label("コード"), key("ArrowRight"), type("9"), key("ArrowLeft"), key("Backspace"), key("End"), key("Home"), key("Delete"), type("78")],
  },
  マスを押す: { path: path("filled"), steps: [cell(1), type("9"), cell(3), key("Backspace"), cell(0), cell(3)] },
  "途中まで入力して押す": { path: path("basic"), steps: [cell(2), type("12"), cell(3), type("3"), cell(0), type("7")] },
  貼り付け: { path: path("basic"), steps: [cell(0), paste("5678"), cell(0), paste("1234")] },
  "途中に貼り付け": { path: path("basic"), steps: [cell(0), type("1"), paste("23")] },
  "余分な文字のある貼り付け": { path: path("basic"), steps: [cell(0), paste(" 56-78 ")] },
  受け付けない文字: { path: path("filled"), steps: [cell(1), type("a"), type(" "), type("9")] },
  英数字: { path: path("alphanumeric"), steps: [cell(0), type("a1"), type("-"), type("Bc")] },
  英字: { path: path("alphabetic"), steps: [cell(0), type("a1b")] },
  伏せ字: { path: path("mask"), steps: [cell(0), type("123"), key("Backspace")] },
  送信: {
    path: path("form"),
    steps: [cell(0), type("1234"), key("Enter"), button("送信")],
  },
  リセット: {
    path: path("form"),
    steps: [cell(0), type("12"), button("リセット"), button("送信"), cell(0), type("34"), ["フォーカスしたままリセット", (page) => page.evaluate(() => document.querySelector("form").reset())], type("5"), button("送信")],
  },
  "最初の値にリセット": {
    path: path("form-filled"),
    steps: [cell(0), type("98"), button("リセット"), button("送信"), button("リセット")],
  },
  "制御のリセット": {
    path: path("form-controlled"),
    steps: [cell(2), type("3"), button("リセット")],
  },
  必須: { path: path("required"), steps: [button("送信"), cell(0), type("1234"), button("送信")] },
  読み取り専用: { path: path("readOnly"), steps: [cell(1), type("9"), key("Backspace")] },
  制御: {
    path: path("controlled"),
    steps: [cell(2), type("3"), button("lock"), cell(3), type("4"), button("lock"), button("set"), cell(0), button("clear"), cell(0), type("5")],
  },
  Field: { path: path("field"), steps: [label("確認コード"), type("12")] },
  "無効の Field": { path: path("field-disabled"), steps: [key("Tab")] },
  "Dialog の中": { path: path("dialog"), steps: [button("開く"), cell(0), type("1234"), key("Escape")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

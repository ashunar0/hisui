// Dialog と PasswordInput など、hisui の部品を、利用側の signal や値で制御する使い方。playground/hono で pnpm dev を起動し、
// 1 つ目に http://localhost:5340/signal/react、2 つ目に http://localhost:5340/signal/a を渡す
const click = (id, name) => [
  `${id} ${name}`,
  (page) =>
    page
      .locator(`[data-case="${id}"]`)
      .getByRole("button", { name, exact: true })
      .first()
      .click(),
];
const at = (label, selector, run = (target) => target.click()) => [
  label,
  (page) => run(page.locator(selector), page),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];
const type = (text) => [text, (page) => page.keyboard.type(text)];
const outside = ["外側", (page) => page.mouse.click(5, 790)];

export const snapshot = () => {
  const all = (selector, read) =>
    [...document.querySelectorAll(selector)].map(read).join();
  const focused = document.activeElement;
  return [
    `フォーカス ${focused === document.body ? "body" : (focused.getAttribute("aria-label") ?? focused.textContent.trim().slice(0, 10))}`,
    `dialog ${all("dialog", (e) => (e.matches(":modal") ? "M" : e.open ? "O" : "-"))}`,
    `expanded ${all("[aria-expanded]", (e) => e.getAttribute("aria-expanded"))}`,
    `input ${all("[data-scope=password-input][data-part=input]", (e) => [e.type, e.disabled, e.getAttribute("aria-invalid"), e.spellcheck, e.value, e.selectionStart].join("/"))}`,
    `切り替え ${all("[data-part=visibility-trigger]", (e) => e.getAttribute("aria-label") + e.textContent)}`,
    all("[data-testid]", (e) => e.textContent),
    `部品 ${all("[data-case=parts] :is(details, input, [data-part=cell], [data-part=item][type])", (e) => (e.localName === "details" ? e.open : e.type === "checkbox" ? e.checked : e.localName === "input" ? e.value : e.textContent + (e.ariaCurrent ?? "")))}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const lock = at("断るか", "[data-case=controlled] input[type=checkbox]");
const steps = {
  "PasswordInput": [
    at("入力欄", "[data-case=password] input"),
    type("abc"),
    click("password", "Show password"),
    type("d"),
    click("password", "Hide password"),
  ],
  "PasswordInput（制御）": [
    at("切り替え", "[data-case=password-controlled] [data-part=visibility-trigger]"),
    click("password-controlled", "外から切り替え"),
    click("password-controlled", "外から切り替え"),
  ],
  "制御（断る）": [
    click("controlled", "外のボタンで開く"),
    lock,
    key("Escape"),
    click("controlled", "閉じる"),
    lock,
    outside,
  ],
  "ただの値で制御": [
    click("by-value", "開く"),
    at("描き直す", "[data-testid=rerender]"),
    key("Escape"),
    click("by-value", "開く"),
    click("by-value", "閉じる"),
  ],
  "開いたときだけ中身を作る": [
    click("lazy", "開く"),
    key("Escape"),
    click("lazy", "開く"),
    click("lazy", "閉じる"),
  ],
  "onCancel で止める": [
    click("veto", "開く"),
    key("Escape"),
    click("veto", "閉じる"),
  ],
  "開いたまま外す": [
    click("removed", "消えるボタンで開く"),
    click("removed", "Dialog ごと外す"),
    click("removed", "表示の切り替え"),
    click("removed", "消えるボタンで開く"),
    key("Escape"),
  ],
  "最初から開いて足す": [click("mounted", "足す"), click("mounted", "Dialog ごと外す")],
  非モーダル: [click("non-modal", "開く"), key("Escape")],
  "部品の制御": [
    at("同意", "[data-case=parts] [type=checkbox]"),
    at("項目b", "[data-case=parts] summary >> nth=1"),
    at("マス", "[data-case=parts] [data-scope=pin-input][data-part=control]"),
    key("End"),
    type("3"),
    click("parts", "page 2"),
    click("parts", "断るか"),
    at("同意（断る）", "[data-case=parts] [type=checkbox]"),
    at("項目a（断る）", "[data-case=parts] summary >> nth=0"),
    at("マス（断る）", "[data-case=parts] [data-scope=pin-input][data-part=control]"),
    key("End"),
    type("4"),
    key("Backspace"),
    click("parts", "next page"),
    click("parts", "外から変更"),
  ],
  フォーム: [click("form", "開く"), click("form", "保存"), click("form", "開く")],
};
export const scenarios = Object.fromEntries(
  Object.entries(steps).map(([name, steps]) => [name, { path: "", steps }]),
);

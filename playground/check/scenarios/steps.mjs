// Steps の操作。画面は react/pages/steps.tsx（起動は react/serve.sh）
// 変更前は、番号のボタンが role="tab" で、Safari でもクリックするとフォーカスが移った。
// その違いより後ろも比べるため、自分で置く
const trigger = (name) => [
  name,
  async (page) => {
    const target = page.locator("[data-scope=steps][data-part=trigger]", {
      hasText: name,
    });
    await target.click();
    await target.focus();
  },
];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];

export const snapshot = () => {
  const all = (part) => [
    ...document.querySelectorAll(`[data-scope=steps][data-part=${part}]`),
  ];
  const shown = (list) =>
    list.filter((e) => e.checkVisibility()).map((e) => e.textContent.trim());
  // 0.2.0 は disabled、いまは aria-disabled
  const off = (e) => e.disabled || e.ariaDisabled === "true";
  const active = document.activeElement;
  return [
    `フォーカス ${active === document.body ? "body" : active.textContent.trim().slice(0, 8)}`,
    `今 ${[...document.querySelectorAll("[data-part=item]")].findIndex((e) => e.matches("[aria-current=step], :has([aria-current=step])"))}`,
    `終わった ${all("indicator").map((e) => e.hasAttribute("data-complete"))}`,
    `中身 ${shown([...document.querySelectorAll("[data-part=content], [data-part=completed-content]")])}`,
    `戻る ${off(document.querySelector("button:not([data-part=trigger])"))}`,
    `次へ ${off([...document.querySelectorAll("button")].find((e) => e.textContent === "次へ"))}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=steps&case=${name}`;
const walk = [
  button("次へ"),
  button("次へ"),
  button("戻る"),
  button("次へ"),
  button("次へ"),
  button("戻る"),
];
export const scenarios = {
  "戻ると次へ": { path: path("basic"), steps: walk },
  番号: {
    path: path("basic"),
    steps: [trigger("項目3"), trigger("項目3"), trigger("項目1"), ["項目2 に移る", (page) => page.locator("[data-part=trigger]").nth(1).focus()], key("Enter")],
  },
  縦: { path: path("basic&vertical"), steps: walk },
  linear: { path: path("basic&linear"), steps: walk },
  "端で押したあとのキーボード操作": {
    path: path("basic"),
    steps: [["次へに移る", (page) => page.locator("[data-part=next-trigger]").focus()], ...Array(4).fill(key("Enter")), key("Shift+Tab"), ...Array(4).fill(key("Enter")), key("Tab"), key("Enter")],
  },
  "端で押したときの onClick": { path: path("loading"), steps: [["戻る", (page) => page.getByText("戻る").dispatchEvent("click")], button("処理"), ["次へ", (page) => page.getByText("次へ").dispatchEvent("click")]] },
  途中から: { path: path("middle"), steps: [button("戻る"), key("Tab")] },
  制御: {
    path: path("controlled"),
    steps: [button("次へ"), button("lock"), button("次へ"), button("lock"), button("set 3"), button("次へ")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

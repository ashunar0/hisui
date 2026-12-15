// Zag の Tabs と Menu。1 つ目に http://localhost:5340/signal/ark、2 つ目に http://localhost:5340/signal/zag を渡す
const button = (name) => (page) =>
  page.getByRole("button", { name, exact: true }).click();
const tab = (name) => (page) =>
  page.getByRole("tab", { name, exact: true }).click();
const key = (name) => [name, (page) => page.keyboard.press(name)];
const openByKey = async (page) => {
  await page.getByRole("button", { name: "メニュー", exact: true }).focus();
  await page.keyboard.press("Enter");
};

export const snapshot = () => {
  const label = (element) =>
    element === document.body ? "body" : element.textContent.slice(0, 8);
  const visible = (selector) =>
    [...document.querySelectorAll(selector)].filter((e) => !e.hidden);
  return [
    `フォーカス ${label(document.activeElement)}`,
    `選択中 ${visible("[role=tab][aria-selected=true]").map(label)}`,
    `中身 ${visible("[role=tabpanel]").map(label)}`,
    `tabindex ${visible("[role=tab]").map((e) => e.tabIndex)}`,
    ...visible("[role=menu]").map((menu) => {
      const trigger = document.getElementById(
        menu.getAttribute("aria-labelledby"),
      );
      const [m, t] = [menu, trigger].map((e) => e.getBoundingClientRect());
      const current = menu.querySelector("[data-highlighted]");
      return `menu 横 ${Math.round(m.x - t.x)} 縦 ${Math.round(m.y - t.bottom)} 候補 ${current?.textContent}`;
    }),
    `expanded ${visible("[aria-haspopup=menu]").map((e) => e.getAttribute("aria-expanded"))}`,
    ...visible("[data-testid]").map((e) => e.textContent),
  ].join(" | ");
};

export const scenarios = {
  tabs: {
    path: "",
    steps: [
      ["B", tab("B")],
      key("ArrowRight"),
      key("ArrowRight"),
      key("End"),
      key("Home"),
    ],
  },
  "tabs（制御）": {
    path: "",
    steps: [
      ["制御 B", tab("制御 B")],
      key("ArrowLeft"),
      ["外から", button("B にする")],
    ],
  },
  "menu（キーボード）": {
    path: "",
    steps: [
      ["開く", openByKey],
      key("ArrowDown"),
      key("ArrowDown"),
      key("a"),
      key("Enter"),
      ["開く", openByKey],
      key("Escape"),
    ],
  },
  "menu（マウス）": {
    path: "",
    steps: [
      ["開く", button("メニュー")],
      ["外側", (page) => page.mouse.click(900, 700)],
      ["開く", button("メニュー")],
      ["選ぶ", (page) => page.getByRole("menuitem", { name: "Date" }).click()],
    ],
  },
  "menu（制御）": {
    path: "",
    steps: [
      ["外から開く", button("外から開く")],
      key("ArrowDown"),
      key("Escape"),
      ["開く", button("制御メニュー")],
      key("Escape"),
    ],
  },
  "menu（開いたまま外す）": {
    path: "",
    steps: [
      ["開く", button("メニュー")],
      [
        "外す",
        (page) =>
          page.evaluate(() =>
            [...document.querySelectorAll("button")]
              .find((e) => e.textContent.trim() === "表示の切り替え")
              .click(),
          ),
      ],
      ["戻す", button("表示の切り替え")],
      ["開く", button("メニュー")],
    ],
  },
};

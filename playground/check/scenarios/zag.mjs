// Zag の Menu、Listbox、Combobox の、React 版（Ark UI）と Hono 版。利用側の signal で制御する使い方を含む。playground/hono で pnpm dev を起動し、
// 1 つ目に http://localhost:5340/signal/samples-react、2 つ目に http://localhost:5340/signal/samples を渡す。
const button = (name) => (page) =>
  page.getByRole("button", { name, exact: true }).click();
const key = (name) => [name, (page) => page.keyboard.press(name)];
const openByKey = async (page) => {
  await page.getByRole("button", { name: "メニュー", exact: true }).focus();
  await page.keyboard.press("Enter");
};

const inZag = (selector) => (page) =>
  page.locator(`[data-case=zag] ${selector}`).first().click();
const day = (page) =>
  page.locator("[data-part=table-cell-trigger][data-value='2025-03-12']:visible").click();
// 追加、選択、開閉、削除を 1 回ずつ
const zagInputs = [
  ["タグの入力欄", inZag("[data-scope=tags-input][data-part=input]")],
  ["b", (page) => page.keyboard.type("b")],
  key("Enter"),
  ["日付", inZag("[data-scope=date-picker][data-part=trigger]")],
  ["12 日", day],
  key("Escape"),
  ["東京", inZag("[data-part=branch-control]")],
  ["削除", inZag("[data-part=item-delete-trigger]")],
];

export const snapshot = () => {
  const label = (element) =>
    element === document.body ? "body" : element.textContent.slice(0, 8);
  const visible = (selector) =>
    [...document.querySelectorAll(selector)].filter((e) => !e.hidden);
  return [
    `フォーカス ${label(document.activeElement)}`,
    ...visible("[role=menu]").map((menu) => {
      const trigger = document.getElementById(
        menu.getAttribute("aria-labelledby"),
      );
      const [m, t] = [menu, trigger].map((e) => e.getBoundingClientRect());
      const current = menu.querySelector("[data-highlighted]");
      return `menu 横 ${Math.round(m.x - t.x)} 縦 ${Math.round(m.y - t.bottom)} 候補 ${current?.textContent}`;
    }),
    `expanded ${visible("[aria-haspopup=menu]").map((e) => e.getAttribute("aria-expanded"))}`,
    `一覧 ${visible("[data-scope=listbox][data-part=item], [data-scope=listbox][data-part=empty]").map((e) => `${e.textContent}${e.dataset.state === "checked" ? "✓" : ""}${"highlighted" in e.dataset ? "*" : ""}`)}`,
    `combobox ${document.querySelector("[data-scope=combobox][data-part=input]").value} / ${[...document.querySelectorAll("[data-scope=combobox]:is([data-part=item], [data-part=empty])")].filter((e) => e.checkVisibility()).map((e) => `${e.textContent}${"highlighted" in e.dataset ? "*" : ""}`)}`,
    `Zag ${document.querySelector("[data-testid=zag]").textContent} 入力 ${[...document.querySelectorAll("[data-case=zag] input")].map((e) => e.value)} 行 ${visible("[data-scope=tree-view][data-part=item], [data-scope=tree-view][data-part=branch-control]").filter((e) => e.checkVisibility()).map((e) => e.textContent)}`,
    `選んだもの ${document.querySelector("[data-testid=selected]").textContent}`,
  ].join(" | ");
};

export const scenarios = {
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
  "listbox（signal で絞り込みと制御）": {
    path: "",
    steps: [
      ["入力欄", (page) => page.getByLabel("絞り込み").click()],
      ["an", (page) => page.keyboard.type("an")],
      key("ArrowDown"),
      key("Enter"),
      ["x", (page) => page.keyboard.type("x")],
      ["消す", (page) => page.getByLabel("絞り込み").fill("")],
      ["外から変える", button("Cherry にする")],
      ["選ぶ", (page) => page.getByRole("option", { name: "Apple" }).click()],
    ],
  },
  "combobox（signal で絞り込みと制御）": {
    path: "",
    steps: [
      ["入力欄", (page) => page.getByRole("combobox", { name: "好きな果物" }).click()],
      ["an", (page) => page.keyboard.type("an")],
      key("ArrowDown"),
      key("Enter"),
      ["消す", (page) => page.getByRole("button", { name: "Clear value" }).click()],
      ["zz", (page) => page.keyboard.type("zz")],
      key("Escape"),
      ["外から変える", button("Banana にする")],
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
  "TagsInput、DatePicker、TreeView（制御）": {
    path: "",
    steps: [
      ...zagInputs,
      ["変更を断る", button("Zag の変更を断る")],
      ...zagInputs,
      ["外から変える", button("Zag を外から変更")],
    ],
  },
};

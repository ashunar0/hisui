// Dialog と Drawer の中で、浮かせて出す部品を押せて、キーボードでも操作できるか。画面は react/pages/in-modal.tsx（起動は react/serve.sh）
// 2 つの画面の比較だけでは、両方で押せなくても「一致」になる。手順の中で結果を確かめ、違えば「操作できない」にする
export const snapshot = () =>
  [
    `フォーカス ${document.activeElement.dataset.part ?? document.activeElement.textContent.trim().slice(0, 12)}`,
    `log ${(window.log ?? []).join()}`,
    `開いている ${[...document.querySelectorAll("[data-part=content]")]
      .filter((e) => e.dataset.state === "open" || e.matches(":popover-open, dialog[open]"))
      .map((e) => e.dataset.scope)}`,
  ].join(" | ");

/** 条件を満たすまで待つ。満たさなければ例外 */
const until = async (page, what, check, arg) => {
  try {
    await page.waitForFunction(check, arg);
  } catch {
    throw new Error(`${what} にならない`);
  }
};
const logged = (text) => (page) =>
  until(page, `log の最後が ${text}`, (text) => window.log?.at(-1) === text, text);
/** 入力欄の値が、最初と変わる */
const changed = (selector, from) => (page) =>
  until(
    page,
    `${selector} の値が ${from} 以外`,
    ([selector, from]) => ![from, ""].includes(document.querySelector(selector).value),
    [selector, from],
  );
const part = (page, scope, name) =>
  page.locator(`[data-scope=${scope}][data-part=${name}]`);
const button = (page, name) => page.getByRole("button", { name, exact: true });
const key = (name) => (page) => page.keyboard.press(name);
const both = (...list) => async (page) => {
  for (const run of list) await run(page);
};
const trigger = (page) => button(page, "trigger");
/** Tab で進んで開く。hover-card と tooltip は、キーボードで動いたときだけ開く */
const tabToTrigger = async (page) => {
  await button(page, "before").focus();
  // WebKit は、Tab でボタンに止まらない。Alt を足すと止まる
  const webkit = page.context().browser().browserType().name() === "webkit";
  await page.keyboard.press(webkit ? "Alt+Tab" : "Tab");
};
const enterOn = (locate) => async (page) => {
  await locate(page).focus();
  await page.keyboard.press("Enter");
};
const visible = (scope) => (page) => part(page, scope, "content").waitFor({ state: "visible" });
/** 中の部品だけが閉じ、入れ物は開いたまま */
const closedOnlyInner = (scope) => (page) =>
  until(
    page,
    `${scope} だけが閉じた状態`,
    (scope) =>
      document.querySelector("dialog[data-part=content][open]:not([popover])") &&
      ![...document.querySelectorAll(`[data-scope=${scope}][data-part=content]`)].some((e) =>
        e.checkVisibility(),
      ),
    scope,
  );
const hex = "[data-scope=color-picker][data-part=channel-input][data-channel=hex]";
const dateInput = "[data-scope=date-picker][data-part=input]";
const comboInput = "[data-scope=combobox][data-part=input]";
const pickedVue = (page) => page.getByText("selected: [vue]").waitFor();
const comboIsVue = (page) =>
  until(page, "Combobox が Vue", (s) => document.querySelector(s).value === "Vue", comboInput);

/** Tooltip の中身は押せない（tooltip.css の pointer-events: none）ので、最前面に出ていることだけを見る */
const isPopoverOpen = (page) =>
  until(page, "Tooltip が最前面", () =>
    document.querySelector("[data-scope=tooltip][data-part=content]").matches(":popover-open"),
  );

/** [マウスの手順, キーボードの手順]。どちらも、最後の Esc は中の部品だけを閉じる */
const parts = {
  select: [
    [(p) => part(p, "select", "trigger").click(), both((p) => p.getByRole("option", { name: "Vue" }).click(), pickedVue)],
    [enterOn((p) => part(p, "select", "trigger")), both(key("ArrowDown"), key("Enter"), pickedVue)],
  ],
  combobox: [
    [(p) => p.locator(comboInput).click(), both((p) => p.getByRole("option", { name: "Vue" }).click(), comboIsVue)],
    [both((p) => p.locator(comboInput).focus(), (p) => p.keyboard.type("vu")), both(key("ArrowDown"), key("Enter"), comboIsVue)],
  ],
  menu: [
    [(p) => trigger(p).click(), both((p) => p.getByRole("menuitem", { name: "Two" }).click(), logged("menu:two"))],
    [enterOn(trigger), both(key("ArrowDown"), key("Enter"), logged("menu:two"))],
  ],
  popover: [
    [(p) => trigger(p).click(), both((p) => button(p, "inside").click(), logged("inside"))],
    [enterOn(trigger), both(key("Enter"), logged("inside"))],
  ],
  "hover-card": [
    [(p) => trigger(p).hover(), both((p) => button(p, "inside").click(), logged("inside"))],
    [tabToTrigger, both(enterOn((p) => button(p, "inside")), logged("inside"))],
  ],
  tooltip: [
    [(p) => trigger(p).hover(), both(isPopoverOpen, (p) => trigger(p).click(), logged("trigger"))],
    [tabToTrigger, both(isPopoverOpen, key("Enter"), logged("trigger"))],
  ],
  "date-picker": [
    [
      (p) => part(p, "date-picker", "trigger").click(),
      both((p) => part(p, "date-picker", "table-cell-trigger").nth(15).click(), changed(dateInput, "")),
    ],
    [
      enterOn((p) => part(p, "date-picker", "trigger")),
      both(key("ArrowRight"), key("Enter"), changed(dateInput, "")),
    ],
  ],
  "color-picker": [
    [
      (p) => part(p, "color-picker", "trigger").click(),
      both((p) => part(p, "color-picker", "swatch-trigger").nth(3).click(), changed(hex, "#10B981")),
    ],
    [
      enterOn((p) => part(p, "color-picker", "trigger")),
      both((p) => part(p, "color-picker", "area-thumb").focus(), key("ArrowLeft"), changed(hex, "#10B981")),
    ],
  ],
};

export const scenarios = {};
for (const box of ["dialog", "drawer"])
  for (const [name, ways] of Object.entries(parts))
    for (const [i, [open, use]] of ways.entries()) {
      const path = `/?page=in-modal&case=${box}-${name}`;
      const opening = [
        ["入れ物を開く", (p) => button(p, "open").click()],
        ["部品を開く", both(open, visible(name))],
      ];
      const way = i ? "キーボード" : "マウス";
      scenarios[`${box} ${name} ${way}`] = { path, steps: [...opening, ["中を操作", use]] };
      // Tooltip の Esc は、入れ物も一緒に閉じる（docs/components.md）
      if (name !== "tooltip")
        scenarios[`${box} ${name} ${way} Esc`] = {
          path,
          steps: [...opening, ["Esc", both(key("Escape"), closedOnlyInner(name))]],
        };
    }

export const modes = { normal: {}, strict: { query: "&strict" } };

// Listbox、Select、Combobox、TagsInput の scenarios で使う、画面の状態と手順
export const snapshot = () => {
  const label = (e) => {
    if (e === document.body) return "body";
    const name = `${e.dataset.scope ?? e.localName}/${e.dataset.part ?? ""}`;
    return `${name} ${e.matches("input") ? e.value : e.textContent.trim().slice(0, 12)}`;
  };
  const text = (list) => [...list].map((e) => e.textContent.trim()).join();
  const lists = [...document.querySelectorAll("[role=listbox]")]
    .filter((e) => e.checkVisibility())
    .map((e) => {
      const { x, y, width } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + 12);
      return [
        e.contains(hit) ? "手前" : "隠れている",
        `候補 ${text(e.querySelectorAll("[role=option][data-highlighted]"))}`,
        `選択中 ${text(e.querySelectorAll("[aria-selected=true]"))}`,
        `全部 ${text(e.querySelectorAll("[role=option]"))}`,
      ].join(" ");
    });
  const tags = [...document.querySelectorAll("[data-part=item-preview]")].map(
    (e) =>
      e.textContent.trim() +
      (e.hasAttribute("data-highlighted") ? "*" : "") +
      (e.checkVisibility() ? "" : "（編集中）"),
  );
  return [
    `フォーカス ${label(document.activeElement)}`,
    ...lists,
    `タグ ${tags}`,
    `入力 ${[...document.querySelectorAll("input:not([hidden])")].map((e) => e.value)}`,
    `expanded ${[...document.querySelectorAll("[role=combobox]")].map((e) => e.getAttribute("aria-expanded"))}`,
    `dialog ${document.querySelectorAll("dialog[data-scope=dialog][open]").length}`,
    `popover ${document.querySelectorAll("[data-scope=popover]:popover-open").length}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

export const key = (name) => [name, (page) => page.keyboard.press(name)];
export const type = (text) => [`${text} と入力`, (page) => page.keyboard.type(text)];
export const outside = ["外側", (page) => page.mouse.click(5, 780)];
export const click = (selector, name = selector) => [
  name,
  (page) => page.locator(selector).first().click(),
];
export const focus = (selector) => [
  `${selector} にフォーカス`,
  (page) => page.locator(selector).first().focus(),
];
export const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
export const option = (name, options) => [
  `${name} を選ぶ`,
  (page) => page.locator("[role=option]:visible", { hasText: name }).click(options),
];
export const modes = { normal: {}, strict: { query: "&strict" } };

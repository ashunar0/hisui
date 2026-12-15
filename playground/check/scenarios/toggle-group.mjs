// ToggleGroup の操作。画面は react/pages/toggle-group.tsx（起動は react/serve.sh）
// 変更前は、1 つだけ選ぶとき radio だった。矢印キーは無くしたので、ここでは押さない。
// 変更前は、Safari でもクリックしたボタンにフォーカスを置いていた。その違いより後ろも比べるため、自分で置く
const item = (name) => [
  name,
  async (page) => {
    const target = page.locator("[data-scope=toggle-group][data-part=item]", {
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

export const snapshot = () =>
  [
    `フォーカス ${document.activeElement.textContent.trim().slice(0, 8)}`,
    ...[
      ...document.querySelectorAll("[data-scope=toggle-group][data-part=item]"),
    ].map(
      (e) =>
        `${e.textContent}=${e.getAttribute("aria-pressed") ?? e.getAttribute("aria-checked")}${e.disabled ? "（無効）" : ""}`,
    ),
    // 変更前は、値が変わらなくても呼ばれることがあったので、続けて同じ値が届いたら 1 回と数える
    `log ${(window.log ?? []).filter((text, i, all) => text !== (all[i - 1] ?? "a"))}`,
  ].join(" | ");

const path = (name) => `/?page=toggle-group&case=${name}`;
const clicks = [item("A"), item("B"), item("B"), item("A"), key("Space"), key("Enter")];
export const scenarios = {
  "1 つ": { path: path("basic"), steps: clicks },
  複数: { path: path("basic&multiple"), steps: clicks },
  外せない: { path: path("fixed"), steps: clicks },
  無効: { path: path("disabled"), steps: [key("Tab")] },
  制御: {
    path: path("controlled"),
    steps: [item("B"), button("lock"), item("A"), button("lock"), item("A"), button("set B")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

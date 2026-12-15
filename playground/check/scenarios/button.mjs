// Button を押せないとき。画面は react/pages/button.tsx（起動は react/serve.sh）
export const snapshot = () => {
  const focused = document.activeElement;
  return [
    `フォーカス ${focused === document.body ? "body" : focused.textContent}`,
    ...[...document.querySelectorAll("[data-scope=button]")].map((e) => `${e.textContent} aria-disabled ${e.ariaDisabled} 透明度 ${getComputedStyle(e).opacity}`),
    `Popover ${document.querySelectorAll(":popover-open").length}`,
    `URL ${location.hash}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};
const path = (name) => `/?page=button&case=${name}`;
const text = (name) => page => page.getByText(name, { exact: true });
const press = (name) => [name, (page) => text(name)(page).click()];
const force = (name) => [`${name} を押す`, (page) => text(name)(page).dispatchEvent("click")];
const enter = (name) => [`${name} で Enter`, async (page) => { await text(name)(page).focus(); await page.keyboard.press("Enter"); }];
const all = ["link", "popover", "double"].flatMap((name) => [force(name), enter(name)]);
export const scenarios = {};
for (const name of ["asChild", "button"]) {
  scenarios[`${name} 処理中`] = { path: path(name), steps: [press("処理中にする"), ...all, press("戻す"), press("link")] };
  scenarios[`${name} 無効`] = { path: path(name), steps: [press("無効にする"), ...all, press("戻す"), press("link")] };
  scenarios[`${name} 押せる`] = { path: path(name), steps: [press("link"), press("double"), press("popover")] };
}
export const modes = { normal: {}, strict: { query: "&strict" } };

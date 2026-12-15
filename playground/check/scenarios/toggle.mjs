// Toggle の操作。画面は react/pages/toggle.tsx（起動は react/serve.sh）
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const key = (name) => [name, (page) => page.keyboard.press(name)];

export const snapshot = () =>
  [
    `フォーカス ${document.activeElement.textContent.trim().slice(0, 8)}`,
    ...[...document.querySelectorAll("[aria-pressed]")].map(
      (e) => `${e.textContent}=${e.getAttribute("aria-pressed")}`,
    ),
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");

const path = (name) => `/?page=toggle&case=${name}`;
export const scenarios = {
  基本: {
    path: path("basic"),
    steps: [button("T"), button("T"), key("Tab"), key("Space"), key("Enter"), key("Tab"), button("通知"), button("通知")],
  },
  制御: {
    path: path("controlled"),
    steps: [button("T"), button("lock"), button("T"), button("lock"), button("T"), button("on")],
  },
  preventDefault: { path: path("prevented"), steps: [button("T")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

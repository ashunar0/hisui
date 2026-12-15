// Toast の操作。画面は react/pages/toast.tsx（起動は react/serve.sh）
import { button, key } from "../list-snapshot.mjs";
export const modes = { normal: {}, strict: { query: "&strict" } };

export const snapshot = () => {
  const label = (e) => (e === document.body ? "body" : `${e.dataset.scope ?? e.localName}/${e.dataset.part ?? ""}`);
  const toasts = [...document.querySelectorAll("[data-scope=toast][data-part=root]")]
    .filter((e) => e.dataset.state === "open")
    .map((e) => {
      const { x, y, width, height } = e.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      return [
        e.textContent.trim(),
        e.dataset.type,
        `アイコン ${getComputedStyle(e.querySelector("[data-part=icon]")).display === "none" ? "なし" : "あり"}`,
        e.closest("dialog") ? "Dialog の中" : "body",
        e.contains(hit) ? "手前" : "隠れている",
        `${Math.round(x)},${Math.round(y)} ${Math.round(width)}x${Math.round(height)}`,
        `opacity ${getComputedStyle(e).opacity}`,
      ].join(" ");
    });
  return [
    `フォーカス ${label(document.activeElement)}`,
    ...toasts,
    `dialog ${document.querySelectorAll("dialog[open]").length}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const wait = (ms) => [`${ms}ms 待つ`, (page) => page.waitForTimeout(ms)];
const part = (name) => [name, (page) => page.locator(`[data-scope=toast][data-state=open] [data-part=${name}]`).first().click()];
const focusToast = ["Toast にフォーカス", (page) => page.locator("[data-scope=toast][data-part=root][data-state=open]").first().focus()];

export const scenarios = {};
for (const [name, where] of [["page", "ページ"], ["inDialog", "Dialog の中"]]) {
  const path = `/?page=toast&case=${name}`;
  scenarios[`${where} 種類`] = { path, steps: ["success", "error", "warning", "info", "loading", "neutral"].map(button) };
  scenarios[`${where} type が undefined`] = { path, steps: [button("undefined"), button("success")] };
  scenarios[`${where} 知らない type`] = { path, steps: [button("custom"), button("success")] };
  // 4 つ目からは順番を待つ
  scenarios[`${where} 待つ`] = { path, steps: [...["success", "error", "info", "undefined", "custom"].map(button), part("close-trigger"), part("close-trigger")] };
  scenarios[`${where} 更新`] = { path, steps: [button("update")] };
  scenarios[`${where} 閉じるボタン`] = { path, steps: [button("success"), button("error"), part("close-trigger"), part("close-trigger")] };
  scenarios[`${where} アクション`] = { path, steps: [button("action"), part("action-trigger")] };
  scenarios[`${where} 時間で消える`] = { path, steps: [button("short"), wait(900)] };
  scenarios[`${where} promise`] = { path, steps: [button("promise"), wait(900)] };
  scenarios[`${where} Esc`] = { path, steps: [button("info"), focusToast, key("Escape"), key("Escape")] };
  scenarios[`${where} Tab`] = { path, steps: [button("action"), focusToast, key("Tab"), key("Tab"), key("Enter")] };
}

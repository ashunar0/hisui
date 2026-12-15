// Clipboard の操作。画面は react/pages/clipboard.tsx（起動は react/serve.sh）
// 書き込みは navigator.clipboard を差し替えて見る。noClipboard は https でないときの代わりの方法を見る
const trigger = [
  "コピー",
  (page) => page.locator("[data-scope=clipboard][data-part=trigger]").click(),
];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const wait = (ms) => [`${ms}ms 待つ`, (page) => page.waitForTimeout(ms)];
const key = (name) => [name, (page) => page.keyboard.press(name)];

export const snapshot = () => {
  const indicator = document.querySelector(
    "[data-scope=clipboard][data-part=indicator]",
  );
  if (!indicator) return "閉じている";
  const input = document.querySelector("[data-scope=clipboard][data-part=input]");
  return [
    `フォーカス ${document.activeElement.dataset.part ?? "body"}`,
    `選択 ${input.selectionStart}-${input.selectionEnd}`,
    `書き込み ${window.written ?? "-"}`,
    // 変更前は、アイコンの形だけで分かる
    `コピーできた ${indicator.hasAttribute("data-copied") || !!indicator.querySelector(".lucide-check")}`,
    // 変更前は、戻ったときに呼ばれなかったので、true だけを見る
    `log ${(window.log ?? []).filter((text) => text === "true").join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=clipboard&case=${name}`;
export const scenarios = {
  ボタン: { path: path("basic"), steps: [trigger, wait(1300), trigger, trigger, wait(1300)] },
  入力欄: { path: path("basic"), steps: [["共有", (page) => page.getByText("共有").click()], key("ControlOrMeta+c"), wait(1300)] },
  "Dialog の中": { path: path("dialog"), steps: [button("開く"), trigger, wait(1300)] },
};

export const modes = {
  normal: {
    init: () =>
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (text) => void (window.written = text) },
      }),
  },
  strict: {
    query: "&strict",
    init: () =>
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (text) => void (window.written = text) },
      }),
  },
  noClipboard: {
    init: () => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
      addEventListener("copy", (event) =>
        // 変更前は、見えない要素を選択してコピーしていた
        (window.written =
          event.clipboardData.getData("text/plain") || `${getSelection()}`),
      );
    },
  },
};

// FileUpload の操作。画面は react/pages/file-upload.tsx（起動は react/serve.sh）
const TYPES = { txt: "text/plain", png: "image/png", pdf: "application/pdf" };
const file = (name, size) => ({
  name,
  mimeType: TYPES[name.split(".")[1]],
  buffer: Buffer.alloc(size, "a"),
});
const choose = (...files) => [
  `選ぶ ${files.map((f) => f[0])}`,
  async (page) => {
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "選択" }).click();
    await (await chooser).setFiles(files.map((f) => file(...f)));
  },
];
const opens = (name, run) => [
  name,
  async (page) => {
    const chooser = page
      .waitForEvent("filechooser", { timeout: 600 })
      .then(() => true, () => false);
    await run(page);
    const opened = await chooser;
    await page.evaluate((o) => (window.log ??= []).push(`開く:${o}`), opened);
  },
];
// ドラッグは OS の操作なので、ブラウザが出すイベントを順番に出す
const drag = (selector, types, ...files) => [
  `${types.join("、")} ${files.map((f) => f[0])} → ${selector}`,
  (page) =>
    page.evaluate(
      ([target, names, list]) => {
        const element = document.querySelector(target);
        const data = new DataTransfer();
        for (const [name, size, type] of list)
          data.items.add(new File(["a".repeat(size)], name, { type }));
        for (const name of names) {
          const event = new DragEvent(name, {
            bubbles: true,
            cancelable: true,
            dataTransfer: data,
            relatedTarget: name === "dragleave" ? document.body : null,
          });
          element.dispatchEvent(event);
          if (name === "drop")
            (window.log ??= []).push(`ブラウザの動作:${!event.defaultPrevented}`);
        }
      },
      [selector, types, files.map(([n, s]) => [n, s, TYPES[n.split(".")[1]]])],
    ),
];
const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
// 変更前と後で読み上げの名前が違うので、並び順で探す
const remove = (index) => [
  `削除 ${index}`,
  (page) => page.locator("[data-part=item-delete-trigger]").nth(index).click(),
];
const press = (name) => [
  `${name} で Enter`,
  async (page) => {
    await page.getByRole("button", { name }).focus();
    await page.keyboard.press("Enter");
  },
];
const enter = ["Enter", (page) => page.keyboard.press("Enter")];
const ZONE = "[data-part=dropzone]";

export const snapshot = () => {
  const input = document.querySelector("input[type=file]");
  const zone = document.querySelector("[data-part=dropzone]");
  const image = document.querySelector("[data-part=item-preview] img");
  return [
    `一覧 ${[...document.querySelectorAll("[data-part=item]")].map((e) => [e.querySelector("[data-part=item-name]").textContent, e.querySelector("[data-part=item-size-text]").textContent].join("/"))}`,
    `input ${[...(input?.files ?? [])].map((f) => f.name)}`,
    `複数 ${input?.multiple} accept ${input?.accept} required ${input?.required} disabled ${input?.disabled}`,
    `重ねている ${zone?.hasAttribute("data-dragging")}`,
    `クリア ${document.querySelector("[data-part=clear-trigger]")?.checkVisibility()}`,
    `画像 ${image ? image.src.slice(0, 5) : "-"}`,
    `フォーカス ${document.activeElement.dataset.part ?? document.activeElement.tagName} ${document.activeElement.matches("button") ? document.activeElement.textContent : ""}`,
    `log ${(window.log ?? []).join()}`,
  ].join(" | ");
};

const path = (name) => `/?page=file-upload&case=${name}`;
export const scenarios = {
  "1 つ": {
    path: path("single"),
    steps: [choose(["a.txt", 10]), choose(["b.png", 1234567]), remove(0), choose(["b.png", 10]), button("クリア")],
  },
  開く: {
    path: path("single"),
    steps: [
      opens("余白", (page) => page.locator(ZONE).click({ position: { x: 20, y: 20 } })),
      opens("ボタン", (page) => page.getByRole("button", { name: "選択" }).click()),
      opens("ラベル", (page) => page.getByText("契約書").click()),
      opens("キー", async (page) => {
        await page.getByRole("button", { name: "選択" }).focus();
        await page.keyboard.press("Enter");
      }),
    ],
  },
  複数: {
    path: path("multiple"),
    steps: [choose(["a.png", 10], ["b.pdf", 20]), choose(["c.txt", 10], ["d.png", 9000]), choose(["e.png", 1], ["f.png", 1]), choose(["e.png", 1]), remove(0)],
  },
  "削除のフォーカス": {
    path: path("multiple"),
    steps: [choose(["a.png", 1], ["b.png", 1], ["c.png", 1]), ["b で Enter", async (page) => { await page.locator("[data-part=item-delete-trigger]").nth(1).focus(); await page.keyboard.press("Enter"); }], enter, enter, choose(["a.png", 1]), press("クリア")],
  },
  "削除のフォーカス asChild": {
    path: path("as-child"),
    steps: [choose(["a.png", 1], ["b.png", 1]), press("削除 a.png"), enter, choose(["a.png", 1]), press("クリア")],
  },
  "削除を断る": {
    path: path("refuse"),
    steps: [choose(["a.png", 1]), press("a.png"), choose(["b.png", 1])],
  },
  ドロップ: {
    path: path("multiple"),
    steps: [
      drag(ZONE, ["dragover"], ["a.png", 10]),
      drag(ZONE, ["dragleave"], ["a.png", 10]),
      drag(ZONE, ["dragover", "drop"], ["a.png", 10], ["c.txt", 10]),
      drag("body", ["dragover", "drop"], ["b.png", 10]),
    ],
  },
  "ドロップ 1 つ": { path: path("single"), steps: [drag(ZONE, ["dragover", "drop"], ["a.png", 10], ["b.png", 10])] },
  "ドロップなし": { path: path("nodrop"), steps: [drag(ZONE, ["dragover", "drop"], ["a.png", 10])] },
  無効: {
    path: path("disabled"),
    steps: [opens("余白", (page) => page.locator(ZONE).click({ position: { x: 20, y: 20 }, force: true })), drag(ZONE, ["dragover", "drop"], ["a.png", 10])],
  },
  フォーム: {
    path: path("form"),
    steps: [choose(["a.txt", 10]), choose(["b.txt", 20]), choose(["big.txt", 9000]), button("送信"), remove(0), button("送信"), button("リセット"), button("送信")],
  },
  Field: { path: path("field"), steps: [choose(["a.txt", 10])] },
  Dialog: { path: path("dialog"), steps: [button("open"), choose(["a.txt", 10]), ["Escape", (page) => page.keyboard.press("Escape")]] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

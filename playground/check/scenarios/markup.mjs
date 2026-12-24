// 属性と CSS だけの部品の操作と、補足文の結び付け。画面は react/pages/markup.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const click = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];
const type = (name, text) => [`${name}に入力`, (page) => page.getByLabel(name).pressSequentially(text)];
const path = (name) => `/?page=markup&case=${name}`;
const descriptions = [click("エラー"), click("自分の id"), click("補足"), click("エラー"), click("補足")];

export const scenarios = {
  "Field の補足文": { path: path("field"), steps: [type("金額", "12"), ...descriptions, type("金額", "3")] },
  "Field の中の Checkbox": { path: path("checkbox"), steps: descriptions },
  "Fieldset の補足文": { path: path("fieldset"), steps: [type("姓", "山田"), ...descriptions] },
  "Tag を外す": { path: path("tag"), steps: [click("「承認待ち」を外す"), click("「営業部」を外す")] },
  Link: {
    path: path("link"),
    steps: [
      ["リンク", (page) => page.getByRole("link", { name: "リンク" }).click()],
      click("ボタン"),
      ["Enter", (page) => page.keyboard.press("Enter")],
    ],
  },
  "選択中の行とアイコン": {
    path: path("row"),
    steps: [["選択", (page) => page.getByLabel("選択").click()], click("アイコン"), type("検索", "12"), click("アイコン")],
  },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

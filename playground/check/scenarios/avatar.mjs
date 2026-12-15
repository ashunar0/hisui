// Avatar の操作。画面は react/pages/avatar.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];

const path = "/?page=avatar";
export const scenarios = {
  画像: { path, steps: [button("赤"), button("青"), button("壊れた画像"), button("赤"), button("なし"), button("壊れた画像")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

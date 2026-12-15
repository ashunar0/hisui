// Table の操作。画面は react/pages/table.tsx（起動は react/serve.sh）
export { snapshot } from "../html-snapshot.mjs";

const button = (name) => [
  name,
  (page) => page.getByRole("button", { name, exact: true }).click(),
];

const path = (name) => `/?page=table&case=${name}`;
export const scenarios = {
  並べ替え: { path: path("sortable"), steps: [button("seats"), button("seats"), button("name"), button("追加"), button("name"), button("seats")] },
  "最初は並べ替えない": { path: path("unsorted"), steps: [button("name"), button("name"), button("name")] },
};

export const modes = { normal: {}, strict: { query: "&strict" } };

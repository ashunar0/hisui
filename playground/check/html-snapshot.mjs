// 部品の要素の属性と状態を、すべて文字にする。React と Hono で違う書き方（自動で付く id、属性の順番）はそろえる。
// ブラウザで動くので、外の変数は使えない
export const snapshot = () => {
  const ids = [];
  const text = (value) =>
    value.replace(/_r_\w+_|:r\w+:|:\w*r\w+:/g, (id) => {
      if (!ids.includes(id)) ids.push(id);
      return `#${ids.indexOf(id)}`;
    });
  const parts = [...document.querySelectorAll("main [data-scope]")].map((e) => {
    const attributes = [...e.attributes]
      // value と checked は、属性ではなく今の状態を見る
      .filter(({ name }) => !/^(class|style|value|checked|data-scope|data-part)$/.test(name))
      .map(({ name, value }) => `${name}=${text(value)}`)
      .sort();
    const state = ["open", "checked", "indeterminate", "value"]
      .filter((key) => key in e && !(key === "value" && e.tagName !== "INPUT"))
      .map((key) => `${key}:${e[key]}`);
    const own = [...e.childNodes]
      .filter((node) => node.nodeType === 3)
      .map((node) => node.data)
      .join("");
    return `<${e.tagName.toLowerCase()} ${[e.dataset.part, ...attributes, ...state].join(" ")}>${own}`;
  });
  const focused = document.activeElement;
  return [
    `フォーカス ${focused === document.body ? "body" : focused.textContent.trim().slice(0, 8) || focused.tagName}`,
    `log ${(window.log ?? []).join()}`,
    ...[...document.querySelectorAll("output")].map((e) => e.textContent),
    ...parts,
  ].join(" | ");
};

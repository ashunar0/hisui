// Field の入力欄の見た目が、単体の入力欄と同じか。画面は react/pages/field.tsx（起動は react/serve.sh）
export const snapshot = () => {
  const look = (e) => {
    const s = getComputedStyle(e);
    return [s.height, s.paddingLeft, s.fontSize, s.backgroundColor, s.borderWidth, s.borderColor, s.borderRadius, s.color, s.boxShadow].join(" ");
  };
  return [...document.querySelectorAll("[data-row]")].map((row) => {
    const [fieldInput, input, fieldTextarea, textarea, select] = row.querySelectorAll("input, textarea, select");
    const same = (a, b) => (look(a) === look(b) ? "同じ" : `違う（${look(a)} / ${look(b)}）`);
    return `${row.dataset.row} Input ${same(fieldInput, input)} Textarea ${same(fieldTextarea, textarea)} Select ${same(select, input)} ${select.hasAttribute("size") || fieldTextarea.hasAttribute("size") ? "size が残る" : ""}`;
  }).join(" | ");
};
const path = "/?page=field&case=look";
export const scenarios = {
  見た目: { path, steps: [] },
  エラー: { path: `${path}&invalid`, steps: [] },
};
export const modes = { normal: {}, dark: { query: "&theme=dark" } };

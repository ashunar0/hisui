// Alert の表示。画面は react/pages/alert.tsx（起動は react/serve.sh）
export const snapshot = () =>
  [...document.querySelectorAll("[data-scope=alert][data-part=title]")]
    .map((title) => {
      const root = title.closest("[data-part=root]");
      const { margin, fontSize } = getComputedStyle(title);
      if (!root) return `${title.textContent} margin ${margin} ${fontSize}`;
      const icon = root.querySelector("[data-part=icon]");
      const style = icon && getComputedStyle(icon);
      const left = title.getBoundingClientRect().x - root.getBoundingClientRect().x;
      return [
        title.textContent,
        `role ${root.getAttribute("role")} emphasis ${root.dataset.emphasis}`,
        `文の左 ${left}`,
        icon && `${style.display} ${icon.offsetWidth}x${icon.offsetHeight} 地 ${style.backgroundColor} 文字 ${style.color} 絵柄 ${style.maskImage.length}`,
      ].join(" ");
    })
    .join("\n");

const path = "/?page=alert";
export const scenarios = { light: { path, steps: [] }, dark: { path: `${path}&theme=dark`, steps: [] } };

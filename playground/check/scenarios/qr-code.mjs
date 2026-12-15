// QrCode の色、余白、保存する画像。画面は react/pages/qr-code.tsx（起動は react/serve.sh）
import { button } from "../list-snapshot.mjs";

export const snapshot = async () => {
  const rgba = (color) => {
    const context = document.createElement("canvas").getContext("2d");
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data].join();
  };
  const frame = document.querySelector("[data-part=frame]");
  const pattern = document.querySelector("[data-part=pattern]");
  // 一番左上の黒いマスまでの数が、周りの余白
  const marks = [...pattern.getAttribute("d").matchAll(/M(\d+),(\d+)/g)];
  const quiet = Math.min(...marks.map((m) => Math.min(m[1], m[2])));
  // 保存した画像の四隅と、一番左上の黒いマスの色
  const href = (window.downloads ?? []).at(-1);
  let saved = "なし";
  if (href) {
    const image = new Image();
    image.src = href;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const at = (x, y) => [...context.getImageData(x, y, 1, 1).data].map((v) => (v > 250 ? 255 : v < 5 ? 0 : v)).join();
    const cell = canvas.width / frame.viewBox.baseVal.width;
    saved = `${href.slice(5, 18)} ${canvas.width}x${canvas.height} 隅 ${at(1, 1)} マス ${at(Math.floor((quiet + 0.5) * cell), Math.floor((quiet + 0.5) * cell))}`;
  }
  return [
    `地 ${rgba(getComputedStyle(frame).backgroundColor)}`,
    `コード ${rgba(getComputedStyle(pattern).fill)}`,
    `余白 ${quiet}`,
    `保存 ${saved}`,
  ].join(" | ");
};

// 保存する代わりに、リンク先を覚えておく
const init = () => {
  HTMLAnchorElement.prototype.click = function () {
    (window.downloads ??= []).push(this.href);
  };
};
export const modes = { light: { init }, dark: { init, query: "&theme=dark" } };
export const scenarios = {
  保存: {
    path: "/?page=qr-code&case=overlay",
    steps: ["image/png", "image/jpeg", "image/svg+xml"].map(button),
  },
};

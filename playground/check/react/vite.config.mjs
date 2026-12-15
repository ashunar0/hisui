// SRC で渡した src のフォルダから部品を読む。変更前と変更後を別のポートで並べるため。
// RUNTIME=hono で、同じ画面を Hono 版の部品で作る
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { writeHonoSrc } from "./hono-src.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT);
const hono = process.env.RUNTIME === "hono";
const out = join(here, "../dist", `react-${port}`);
mkdirSync(out, { recursive: true });
const src = hono
  ? writeHonoSrc(resolve(process.env.SRC), join(here, "../dist", `hono-${port}`))
  : resolve(process.env.SRC);
const css = join(here, "../dist", `react-${port}.css`);
writeFileSync(
  css,
  `@import "${src}/index.css";\n@source "${src}";\n@source "${here}/pages";\n`,
);

export default {
  root: here,
  // StrictMode で effect が 2 回動くのは開発用のビルドだけ
  mode: "development",
  define: { "process.env.NODE_ENV": '"development"' },
  plugins: [
    {
      name: "hisui-css",
      enforce: "pre",
      resolveId: (id) => (id === "virtual:hisui.css" ? css : undefined),
    },
    !hono && react(),
    // recharts は React 専用なので、Hono ではビルドできない
    hono && {
      name: "hisui-skip-chart",
      enforce: "pre",
      load: (id) =>
        id.endsWith("/pages/chart.tsx") ? "export default () => null;" : undefined,
    },
    tailwindcss(),
  ],
  ...(hono && { oxc: { jsx: { runtime: "automatic", importSource: "hono/jsx" } } }),
  resolve: {
    alias: [
      { find: "@", replacement: src },
      // 画面は React の書き方のまま使う
      ...(hono
        ? [
            { find: /^react$/, replacement: "hono/jsx" },
            { find: /^react-dom$/, replacement: "hono/jsx/dom" },
            { find: /^react-dom\/client$/, replacement: "hono/jsx/dom/client" },
            { find: /^react\/jsx-(dev-)?runtime$/, replacement: "hono/jsx/jsx-runtime" },
          ]
        : []),
    ],
    dedupe: ["react", "react-dom"],
  },
  build: { outDir: out, emptyOutDir: true, minify: false },
  preview: { port, strictPort: true },
};

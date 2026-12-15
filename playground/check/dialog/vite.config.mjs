// SRC で渡した src のフォルダから部品を読む。変更前と変更後を別のポートで並べるため
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

const here = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT);
const src = resolve(process.env.SRC);
const out = join(here, "../dist", `dialog-${port}`);
mkdirSync(out, { recursive: true });
const css = join(here, "../dist", `dialog-${port}.css`);
writeFileSync(
  css,
  `@import "${src}/index.css";\n@source "${src}";\n@source "${here}/main.tsx";\n`,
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
    react(),
    tailwindcss(),
  ],
  resolve: { alias: { "@": src }, dedupe: ["react", "react-dom"] },
  build: { outDir: out, emptyOutDir: true, minify: false },
  preview: { port, strictPort: true },
};

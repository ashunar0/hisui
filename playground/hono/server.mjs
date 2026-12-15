// http://localhost:5340/hono と /react で、同じページを JS なしの HTML で表示する。?theme=dark で dark。
// 部品は src/components/ui の tsx をそのまま使う。Hono JSX 側は、ビルドのときに react を hono/jsx に差し替える
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { serve } from "@hono/node-server";
import { build } from "esbuild";
import { Hono } from "hono";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const out = join(here, "dist");
const port = Number(process.env.PORT ?? 5340);

const bundle = (name, options) =>
  build({
    entryPoints: [join(here, `entry-${name}.tsx`)],
    outfile: join(out, `${name}.mjs`),
    bundle: true,
    format: "esm",
    platform: "node",
    jsx: "automatic",
    loader: { ".woff2": "file" },
    tsconfigRaw: {},
    ...options,
    alias: { "@": join(root, "src"), ...options.alias },
  });

await bundle("hono", {
  jsxImportSource: "hono/jsx",
  // 部品は ../../src にあるので、hono はこのフォルダから探す
  nodePaths: [join(here, "node_modules")],
  alias: { react: "hono/jsx", "react-dom": "hono/jsx/dom" },
});
await bundle("react", {
  jsxImportSource: "react",
  banner: {
    js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);',
  },
});

const pages = {
  hono: await import(pathToFileURL(join(out, "hono.mjs")).href),
  react: await import(pathToFileURL(join(out, "react.mjs")).href),
};

const require = createRequire(join(root, "package.json"));
const fontCss = require.resolve("@fontsource-variable/wix-madefor-text");
const styles = join(root, "src/components/ui/styles");

const app = new Hono();
// 部品の CSS（tsx の import をまとめたもの）。Tailwind は読み込まない
app.get("/hisui.css", async (c) => {
  const css = await readFile(join(out, "hono.css"), "utf8");
  return c.body(css, 200, { "content-type": "text/css" });
});
app.get("/styles/:file", async (c) => {
  const css = await readFile(join(styles, c.req.param("file")), "utf8");
  return c.body(css, 200, { "content-type": "text/css" });
});
app.get("/font/index.css", async (c) =>
  c.body(await readFile(fontCss, "utf8"), 200, { "content-type": "text/css" }),
);
app.get("/font/files/:file", async (c) =>
  c.body(await readFile(join(dirname(fontCss), "files", c.req.param("file"))), 200, {
    "content-type": "font/woff2",
  }),
);
app.get("/:runtime{hono|react}", (c) => {
  const theme = c.req.query("theme") === "dark" ? "dark" : "light";
  return c.html(`<!doctype html>
<html lang="ja" data-theme="${theme}">
<head><meta charset="utf-8"><title>${c.req.param("runtime")}</title>
<link rel="stylesheet" href="/font/index.css">
<link rel="stylesheet" href="/styles/index.css">
<link rel="stylesheet" href="/hisui.css">
<style>body{margin:0;background:var(--hs-color-bg);color:var(--hs-color-fg)}</style></head>
<body><header style="display:flex;gap:16px;padding:16px 28px 0">
<a style="color:inherit" href="/hono?theme=${theme}">Hono JSX</a><a style="color:inherit" href="/react?theme=${theme}">React</a>
<a style="color:inherit" href="?theme=${theme === "dark" ? "light" : "dark"}">${theme === "dark" ? "light" : "dark"} で表示</a></header>
${pages[c.req.param("runtime")].render()}</body></html>`);
});
app.get("/", (c) => c.html('<a href="/hono">Hono JSX</a> / <a href="/react">React</a>'));

serve({ fetch: app.fetch, port }, () =>
  console.log(`http://localhost:${port}/hono  http://localhost:${port}/react`),
);

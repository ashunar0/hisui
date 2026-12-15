// http://localhost:5340/hono と /react で、同じページを JS なしの HTML で表示する。?theme=dark で dark。
// 部品は src/components/ui の tsx をそのまま使う。Hono JSX 側は、ビルドのときに react を hono/jsx に差し替える
// /signal/a などは、ブラウザ側でも動かす PasswordInput と Dialog の試作（signal/）
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { serve } from "@hono/node-server";
import { build } from "esbuild";
import { Hono } from "hono";
import { writeHonoSrc } from "../check/react/hono-src.mjs";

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

// 試作の版。サーバー用とブラウザ用を 1 つずつ作る。
// react: hisui の React 版のまま / hooks: それを hono/jsx に差し替えたもの / a: 配っている Hono 版 / b: signal、実験ブランチ
// samples: 配っている Popover と、試作の Tabs（a/）と Menu（zag/。Zag.js を signal につないだもの） / samples-react: 同じ画面の React 版
const hono = (name) => join(here, "node_modules", name, "dist/jsx");
const honoAlias = (name) => ({
  react: join(hono(name), "index.js"),
  "react-dom": join(hono(name), "dom/index.js"),
  "hono/jsx": join(hono(name), "index.js"),
  "hono/jsx/jsx-runtime": join(hono(name), "jsx-runtime.js"),
  "hono/jsx/dom": join(hono(name), "dom/index.js"),
  "hono/jsx/signal": join(hono(name), "signal/index.js"),
  "#client": join(hono(name), "dom/client.js"),
  "#server": join(hono(name), "dom/server.js"),
});
// 配っている Hono 版の部品を、利用側と同じ形で並べたもの
const honoSrc = writeHonoSrc(join(root, "src"), join(out, "hono-src"));
const signalPart = (path) => join(here, "signal", path);
const variants = {
  react: {
    title: "React",
    jsxImportSource: "react",
    alias: {
      "#client": "react-dom/client",
      "#server": "react-dom/server",
      "#demo": signalPart("demo-react.tsx"),
    },
  },
  hooks: {
    title: "React 版を hono/jsx に差し替え",
    jsxImportSource: "hono/jsx",
    alias: { ...honoAlias("hono"), "#demo": signalPart("demo-react.tsx") },
  },
  a: {
    title: "A: 配っている Hono 版（Hono 5.0.3）",
    jsxImportSource: "hono/jsx",
    alias: {
      ...honoAlias("hono"),
      "@": honoSrc,
      "#demo": signalPart("demo-signal.tsx"),
      "#ui": signalPart("a/index.ts"),
    },
  },
  b: {
    title: "B: signal（実験ブランチ）",
    jsxImportSource: "hono/jsx",
    alias: {
      ...honoAlias("hono-b"),
      "#demo": signalPart("demo-signal.tsx"),
      "#ui": signalPart("b/index.ts"),
    },
  },
  samples: {
    title: "Popover・Tabs・Menu（Hono 5.0.3）",
    jsxImportSource: "hono/jsx",
    alias: {
      ...honoAlias("hono"),
      "@": honoSrc,
      "#demo": signalPart("samples-signal.tsx"),
    },
  },
  "samples-react": {
    title: "Popover・Tabs・Menu（React）",
    jsxImportSource: "react",
    alias: {
      "#client": "react-dom/client",
      "#server": "react-dom/server",
      "#demo": signalPart("samples-react.tsx"),
    },
  },
};
if (!existsSync(hono("hono-b"))) {
  delete variants.b;
  console.log("B は signal/prepare-b.sh を実行すると表示できる");
}
for (const [name, { jsxImportSource, alias }] of Object.entries(variants)) {
  const options = {
    jsxImportSource,
    alias,
    nodePaths: [join(root, "node_modules")],
    define: { "process.env.NODE_ENV": '"production"' },
  };
  await bundle(`signal-${name}-server`, {
    ...options,
    entryPoints: [signalPart("server.tsx")],
    banner: {
      js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);',
    },
  });
  await bundle(`signal-${name}-client`, {
    ...options,
    entryPoints: [signalPart("client.tsx")],
    platform: "browser",
  });
  variants[name].render = (
    await import(pathToFileURL(join(out, `signal-${name}-server.mjs`)).href)
  ).render;
}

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
app.get("/signal/:file{.+\\.(?:mjs|css)}", async (c) => {
  const file = c.req.param("file");
  return c.body(await readFile(join(out, `signal-${file}`), "utf8"), 200, {
    "content-type": file.endsWith(".css") ? "text/css" : "text/javascript",
  });
});
// ?open で、最初から開いた Dialog を描く。?js=0 で、サーバーで描いた HTML だけを表示する
app.get("/signal/:variant", (c) => {
  const name = c.req.param("variant");
  const variant = variants[name];
  if (!variant) return c.notFound();
  const theme = c.req.query("theme") === "dark" ? "dark" : "light";
  const open = c.req.query("open") !== undefined;
  const links = Object.entries(variants)
    .map(([key, { title }]) => `<a style="color:inherit" href="/signal/${key}?theme=${theme}">${title}</a>`)
    .join("");
  return c.html(`<!doctype html>
<html lang="ja" data-theme="${theme}">
<head><meta charset="utf-8"><title>${variant.title}</title>
<link rel="stylesheet" href="/font/index.css">
<link rel="stylesheet" href="/styles/index.css">
<link rel="stylesheet" href="/signal/${name}-client.css">
<style>body{margin:0;background:var(--hs-color-bg);color:var(--hs-color-fg)}</style></head>
<body><header style="display:flex;flex-wrap:wrap;gap:16px;padding:16px 28px 0"><strong>${variant.title}</strong>${links}</header>
<main id="root" style="padding:16px"${open ? " data-default-open" : ""}>${variant.render(open)}</main>
${c.req.query("js") === "0" ? "" : `<script type="module" src="/signal/${name}-client.mjs"></script>`}</body></html>`);
});
app.get("/", (c) => c.html('<a href="/hono">Hono JSX</a> / <a href="/react">React</a> / <a href="/signal/a">signal の試作</a>'));

serve({ fetch: app.fetch, port }, () =>
  console.log(`http://localhost:${port}/hono  http://localhost:${port}/react`),
);

// 真偽の props が、React と Hono、サーバー側とブラウザ側で同じ属性になるかを見る
//   node attributes.mjs [変更前の src のフォルダ]
// 変更前の src を渡すと、React 版の HTML が変わっていないかも見る
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as playwright from "playwright";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const out = join(here, "dist");
await mkdir(out, { recursive: true });
const { build } = createRequire(join(here, "../hono/package.json"))("esbuild");
const honoJsx = join(here, "../hono/node_modules/hono/dist/jsx");
const runtimes = {
  react: {
    jsxImportSource: "react",
    alias: { "#server": "react-dom/server", "#client": "react-dom/client" },
  },
  hono: {
    jsxImportSource: "hono/jsx",
    alias: {
      "#server": join(honoJsx, "dom/server.js"),
      "#client": join(honoJsx, "dom/client.js"),
      react: join(honoJsx, "index.js"),
      "react-dom": join(honoJsx, "dom/index.js"),
      "hono/jsx/jsx-runtime": join(honoJsx, "jsx-runtime.js"),
    },
  },
};

async function bundle(runtime, src, name) {
  const { jsxImportSource, alias } = runtimes[runtime];
  const options = {
    bundle: true,
    format: "esm",
    jsx: "automatic",
    jsxImportSource,
    tsconfigRaw: {},
    nodePaths: [join(root, "node_modules")],
    define: { "process.env.NODE_ENV": '"production"' },
    alias: { ...alias, "@": resolve(src) },
  };
  const server = join(out, `${name}.mjs`);
  await build({
    ...options,
    platform: "node",
    entryPoints: [join(here, "attributes/server.tsx")],
    outfile: server,
    banner: {
      js: 'import { createRequire } from "node:module"; const require = createRequire(import.meta.url);',
    },
  });
  const browser = join(out, `${name}-browser.js`);
  await build({
    ...options,
    entryPoints: [join(here, "attributes/browser.tsx")],
    outfile: browser,
  });
  return {
    html: (await import(pathToFileURL(server).href)).html,
    script: browser,
  };
}

// ブラウザで動かす。要素ごとに、属性を [名前, 値] で並べる
const readAttributes = () => {
  const ids = new Map();
  const normalize = (value) =>
    value.replace(/:r[0-9a-v]+:|_R_\w*?_|_r_\w+?_/g, (id) => {
      if (!ids.has(id)) ids.set(id, `id${ids.size}`);
      return ids.get(id);
    });
  return [...document.querySelectorAll("#root *")].map((element) => {
    const { scope, part } = element.dataset;
    // Field と Fieldset は、サーバーでは、置いていない補足文の id も指す。無い id はブラウザが無視するので、比べない
    const described = element.getAttribute("aria-describedby");
    if (described !== null) {
      const placed = described.split(" ").filter((id) => document.getElementById(id));
      if (placed.length) element.setAttribute("aria-describedby", placed.join(" "));
      else element.removeAttribute("aria-describedby");
    }
    const attributes = [...element.attributes].map(({ name, value }) => [
      name,
      // 中身が "" でも "true" でも読み取り専用になる。React と Hono で書き方が違うだけなので、そろえる
      name === "readonly" && value === "true"
        ? ""
        : name === "style"
          ? element.style.cssText
          : normalize(value),
    ]);
    return [
      `${element.localName}[${scope}/${part}]`,
      Object.fromEntries(attributes),
    ];
  });
};

function report(title, a, b) {
  const lines = new Set();
  if (a.length !== b.length) lines.add(`要素の数 ${a.length} と ${b.length}`);
  a.forEach(([name, left], i) => {
    const right = b[i]?.[1] ?? {};
    for (const key of new Set([...Object.keys(left), ...Object.keys(right)]))
      if (left[key] !== right[key])
        lines.add(
          `${name} ${key}: ${JSON.stringify(left[key])} と ${JSON.stringify(right[key])}`,
        );
  });
  console.log(`${title}: ${lines.size ? "違う" : `同じ（${a.length} 要素）`}`);
  for (const line of lines) console.log(`   ${line}`);
}

const src = join(root, "src");
const react = await bundle("react", src, "react");
const hono = await bundle("hono", src, "hono");
const old =
  process.argv[2] && (await bundle("react", process.argv[2], "react-before"));

for (const name of ["chromium", "firefox", "webkit"]) {
  const browser = await playwright[name].launch();
  const read = async (html, script) => {
    const page = await browser.newPage();
    await page.setContent(`<!doctype html><div id="root">${html}</div>`);
    if (script) {
      await page.addScriptTag({ path: script });
      await page.waitForTimeout(300);
    }
    const attributes = await page.evaluate(readAttributes);
    await page.close();
    return attributes;
  };
  const reactServer = await read(react.html);
  const honoServer = await read(hono.html);
  if (old) {
    report(
      `${name} React 変更前と変更後（サーバー）`,
      await read(old.html),
      reactServer,
    );
    report(
      `${name} React 変更前と変更後（ブラウザ）`,
      await read("", old.script),
      await read("", react.script),
    );
  }
  report(`${name} React と Hono（サーバー）`, reactServer, honoServer);
  report(
    `${name} Hono のサーバーとブラウザ`,
    honoServer,
    await read("", hono.script),
  );
  await browser.close();
}

// CSS が読まれる順番を変えても、全部品の見た目が同じになるかを見る。使い方は docs/components.md の「確かめ方」
//   node order.mjs                       今の src で、順番を変えて比べる
//   node order.mjs --before=<変更前の src>  変更前の、ふつうの順番の見た目とも比べる
//   node order.mjs --browsers=chromium --only=demos/select
//
// 部品の CSS を 1 ファイルずつ <style> にして読み、その並びだけを入れ替える。比べるのは、data-scope の付いた要素と
// その ::before などの計算後のスタイル全部と、画面の画素。Chromium では、hover、focus、ハイコントラスト表示でも見る
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import pixelmatch from "pixelmatch";
import * as playwright from "playwright";
import { PNG } from "pngjs";

const here = dirname(fileURLToPath(import.meta.url));
const { values: args } = parseArgs({
  options: {
    src: { type: "string", default: join(here, "../../src") },
    before: { type: "string" },
    browsers: { type: "string", default: "chromium,firefox,webkit" },
    only: { type: "string", default: "" },
    port: { type: "string", default: "5461" },
  },
});

// ---- 画面の一覧 ------------------------------------------------------------------
const trigger = (scope) => `[data-scope="${scope}"][data-part="trigger"]`;
const targets = [
  ...readdirSync(join(here, "../../src/screens/docs/components/demos")).map((name) => ({ page: "demos", name })),
  // 開いた状態と、デモに無い状態
  ...["basic", "sub", "options"].map((name) => ({ page: "menu", name, open: true })),
  ...["basic", "multiple", "disabled", "field"].map((name) => ({ page: "select", name, open: true })),
  ...["basic", "multiple", "disabled", "field"].map((name) => ({ page: "combobox", name, open: true })),
  ...["basic", "range", "limited", "month", "year", "invalid", "fieldDisabled"].map((name) => ({ page: "date-picker", name, open: true })),
  ...["basic", "disabled", "invalid"].map((name) => ({ page: "color-picker", name, open: true })),
  ...["basic", "multiple", "filter", "disabled"].map((name) => ({ page: "listbox", name })),
  ...["inline", "dialogOpen"].map((name) => ({ page: "command", name })),
  ...["defaultOpen", "arrow"].flatMap((name) => [{ page: "tooltip", name }, { page: "hover-card", name }]),
  { page: "popover", name: "basic", click: `${trigger("popover")}, button` },
  { page: "alert", name: "" },
  ...["field", "fieldset", "tag", "link", "row"].map((name) => ({ page: "markup", name })),
  { page: "dialog", name: "alert", click: "button" },
  { page: "drawer", name: "basic", click: "button" },
  { page: "toast", name: "shownAction" },
  ...["disabled", "readOnly", "field"].map((name) => ({ page: "tags-input", name })),
  ...["disabled", "field"].flatMap((name) => ["number-input", "editable", "slider", "file-upload"].map((page) => ({ page, name }))),
  { page: "editable", name: "open" },
  ...["bar", "pie"].map((name) => ({ page: "chart", name })),
].filter(({ page, name }) => `${page}/${name}`.startsWith(args.only));

// ---- ビルド ----------------------------------------------------------------------
const require = createRequire(join(here, "../../package.json"));
const load = (name) => import(pathToFileURL(require.resolve(name)).href);
const { build, preview } = await load("vite");
const { default: tailwindcss } = await load("@tailwindcss/vite");
const { default: react } = await load("@vitejs/plugin-react");

async function serve(srcPath, port) {
  const src = resolve(srcPath);
  const root = join(here, "react");
  const out = join(here, "dist", `order-${port}`);
  const css = join(here, "dist", `order-${port}.css`);
  mkdirSync(out, { recursive: true });
  writeFileSync(css, `@import "${src}/index.css";\n@source "${src}";\n@source "${root}/pages";\n`);
  const config = {
    configFile: false,
    root,
    logLevel: "error",
    plugins: [
      {
        name: "hisui-sheets",
        enforce: "pre",
        resolveId(id, importer) {
          if (id === "virtual:hisui.css") return css;
          if (id.endsWith(".css") && importer?.startsWith(join(src, "components/ui")))
            return `\0sheet:${relative(join(src, "components/ui"), resolve(dirname(importer), id))}.js`;
        },
        load(id) {
          if (!id.startsWith("\0sheet:")) return;
          const file = id.slice("\0sheet:".length, -".js".length);
          const text = readFileSync(join(src, "components/ui", file), "utf8");
          return `const style = document.createElement("style");
style.dataset.file = ${JSON.stringify(file)};
style.textContent = ${JSON.stringify(text)};
document.head.append(style);`;
        },
      },
      react(),
      tailwindcss(),
    ],
    resolve: { alias: { "@": src }, dedupe: ["react", "react-dom"] },
    build: { outDir: out, emptyOutDir: true, minify: false },
    preview: { port, strictPort: true },
  };
  await build(config);
  return preview(config);
}

// ---- 並べ替え --------------------------------------------------------------------
function shuffle(length, seed) {
  const order = [...Array(length).keys()];
  for (let i = length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
/** 画素の差。描画のタイミングで数画素ゆれることがあるので、違えば撮り直す */
async function differs(shootA, shootB) {
  for (let i = 0; ; i++) {
    const difference = pixels(await shootA(), await shootB());
    if (!difference || i === 2) return difference;
  }
}
const orders = {
  ふつう: (n) => [...Array(n).keys()],
  逆順: (n) => [...Array(n).keys()].reverse(),
  ...Object.fromEntries([1, 2, 3].map((seed) => [`乱した順 ${seed}`, (n) => shuffle(n, seed * 7919)])),
};

async function prepare(page) {
  // global css の <link> も <style> にして、部品の CSS と一緒に並べ替える
  await page.evaluate(async () => {
    for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
      const style = document.createElement("style");
      style.dataset.file = "global";
      const text = await (await fetch(link.href)).text();
      // 書体の定義は動かさない。動かすたびに WebKit が読み直し、その間だけ文字の幅が変わる
      const faces = document.createElement("style");
      faces.textContent = (text.match(/@font-face\s*{[^}]*}/g) ?? []).join("\n");
      document.head.prepend(faces);
      style.textContent = text.replace(/@font-face\s*{[^}]*}/g, "");
      link.replaceWith(style);
    }
    window.sheets = [...document.querySelectorAll("style[data-file]")];
  });
  await page.evaluate(() => document.fonts.ready);
}
const reorder = (page, order) =>
  page.evaluate((order) => document.head.append(...order.map((i) => window.sheets[i])), order);

/** 要素ごとの、計算後のスタイル。[名前, "プロパティ: 値" の一覧] */
const read = (page) =>
  page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      if (animation.effect.getComputedTiming().endTime === Infinity) {
        animation.pause();
        animation.currentTime = 0;
      } else animation.finish();
    }
    const result = [];
    for (const element of document.querySelectorAll("[data-scope]")) {
      for (const pseudo of [null, "::before", "::after", "::placeholder"]) {
        if (pseudo === "::placeholder" && !element.matches("input, textarea")) continue;
        const style = getComputedStyle(element, pseudo);
        if (pseudo?.length < 9 && ["none", "normal"].includes(style.content)) continue;
        const { scope, part } = element.dataset;
        const lines = [];
        // カスタムプロパティは、見た目に出たものだけを見ればよい（並ぶ順番も決まっていない）
        for (const name of style) if (!name.startsWith("--")) lines.push(`${name}: ${style.getPropertyValue(name)}`);
        result.push([`${scope}/${part}${pseudo ?? ""}`, lines.join("\n")]);
      }
    }
    return result;
  });

function compare(a, b) {
  if (a.length !== b.length) return [`要素の数が違う（${a.length} と ${b.length}）`];
  const found = new Set();
  a.forEach(([name, styles], i) => {
    if (styles === b[i][1]) return;
    const other = b[i][1].split("\n");
    styles.split("\n").forEach((line, j) => {
      if (line !== other[j]) found.add(`${name} ${line} → ${other[j]?.replace(/^[^:]+: /, "")}`);
    });
  });
  return [...found];
}
function pixels(a, b) {
  if (a.equals(b)) return 0;
  const [x, y] = [PNG.sync.read(a), PNG.sync.read(b)];
  if (x.width !== y.width || x.height !== y.height) return "大きさが違う";
  return pixelmatch(x.data, y.data, null, x.width, x.height, { threshold: 0 });
}

// ---- 状態 ------------------------------------------------------------------------
const force = (forcedPseudoClasses) => async (page) => {
  const client = await page.context().newCDPSession(page);
  await client.send("DOM.enable");
  await client.send("CSS.enable");
  const { root } = await client.send("DOM.getDocument");
  const { nodeIds } = await client.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "[data-scope]" });
  for (const nodeId of nodeIds) await client.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses });
  // 切断すると、状態も元に戻る
  return () => client.detach();
};
const states = {
  "": async () => {},
  hover: force(["hover"]),
  focus: force(["focus", "focus-visible", "focus-within"]),
  ハイコントラスト: async (page) => {
    await page.emulateMedia({ forcedColors: "active" });
    return () => page.emulateMedia({ forcedColors: "none" });
  },
};

async function visit(browser, port, { page: name, name: case_, open, click }) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`http://localhost:${port}/?page=${name}&case=${case_}${open ? "&open" : ""}`);
  await page.waitForSelector("main *");
  await prepare(page);
  if (click) await page.locator(click).first().click();
  // フォーカスの輪と、入力欄のカーソルの点滅を消す
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(400);
  // 画面の外の部品も撮る。screenshot の fullPage は、ハイコントラスト表示の設定が外れるので使わない
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: 1280, height: Math.min(Math.max(height, 900), 6000) });
  await page.waitForTimeout(200);
  if (errors.length) throw new Error(errors[0]);
  return page;
}

// ---- 実行 ------------------------------------------------------------------------
const port = Number(args.port);
const servers = [await serve(args.src, port)];
if (args.before) servers.push(await serve(args.before, port + 1));
let checked = 0;
const problems = [];

async function check(browser, browserName, target) {
  const label = `${browserName} ${target.page}/${target.name}`;
  const report = (where, found, image) => {
    if (!found.length && !image) return;
    problems.push(label);
    console.log(`違う ${label} ${where}: 画素の差 ${image}\n${found.slice(0, 8).map((line) => `   ${line}`).join("\n")}${found.length > 8 ? `\n   ほか ${found.length - 8} 件` : ""}`);
  };
  const page = await visit(browser, port, target);
  const old = args.before && (await visit(browser, port + 1, target));
  const count = await page.evaluate(() => window.sheets.length);
  for (const [state, apply] of Object.entries(states)) {
    if (state && browserName !== "chromium") continue;
    const restore = await apply(page);
    const shoot = (order) => async () => {
      await reorder(page, order(count));
      await read(page); // アニメーションを終わらせる
      return page.screenshot({ caret: "hide" });
    };
    await reorder(page, orders.ふつう(count));
    const base = await read(page);
    for (const [orderName, order] of Object.entries(orders)) {
      await reorder(page, order(count));
      const styles = await read(page);
      checked++;
      report(`${state} ${orderName}`, compare(base, styles), await differs(shoot(orders.ふつう), shoot(order)));
    }
    if (old) {
      const restoreOld = await apply(old);
      await reorder(old, orders.ふつう(await old.evaluate(() => window.sheets.length)));
      report(`${state} 変更前と`, compare(await read(old), base), await differs(() => old.screenshot({ caret: "hide" }), shoot(orders.ふつう)));
      await restoreOld?.();
    }
    await restore?.();
  }
  await page.close();
  await old?.close();
}

for (const browserName of args.browsers.split(",")) {
  const browser = await playwright[browserName].launch();
  const queue = [...targets];
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      for (let target; (target = queue.shift()); )
        await check(browser, browserName, target).catch((error) => {
          problems.push(target.name);
          console.log(`失敗 ${browserName} ${target.page}/${target.name}: ${error.message.split("\n")[0]}`);
        });
    }),
  );
  await browser.close();
}
for (const server of servers) await server.close();
console.log(`${targets.length} 画面、${checked} 通りを確かめて、${new Set(problems).size} 画面が違う`);
process.exitCode = problems.length ? 1 : 0;

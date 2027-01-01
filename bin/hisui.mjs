#!/usr/bin/env node
import { readFile, readdir, writeFile, mkdir, access, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

// main の変更に影響されないように、この CLI と同じバージョンのタグから取得する
const DEFAULT_REGISTRY =
  "https://raw.githubusercontent.com/ashunar0/hisui/v0.4.0";
const REGISTRY_BASE = process.env.HISUI_REGISTRY ?? DEFAULT_REGISTRY;

const CONFIG_FILE = "hisui.json";
const TOKEN_MARKER_START = "/* hisui-ui:tokens:start */";
const TOKEN_MARKER_END = "/* hisui-ui:tokens:end */";

// ---------- utils ----------

const cwd = process.cwd();

function log(...args) {
  console.log(...args);
}
function warn(...args) {
  console.warn("\x1b[33m!\x1b[0m", ...args);
}
function ok(...args) {
  console.log("\x1b[32m✓\x1b[0m", ...args);
}
function err(...args) {
  console.error("\x1b[31m✗\x1b[0m", ...args);
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${url} -> ${res.status}`);
  return res.json();
}
async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`fetch ${url} -> ${res.status}`);
  return res.text();
}

function run(cmd, args, opts = {}) {
  return new Promise((resolveP, rejectP) => {
    const p = spawn(cmd, args, { stdio: "inherit", cwd, ...opts });
    p.on("close", (code) => {
      if (code === 0) resolveP();
      else rejectP(new Error(`${cmd} exited ${code}`));
    });
  });
}

async function prompt(question, defaultValue) {
  const rl = createInterface({ input, output });
  const q = defaultValue ? `${question} (${defaultValue}): ` : `${question}: `;
  // CI など入力できない環境では、答えが来ないまま閉じる。待ち続けると何も書かずに終わるので、既定値で進む
  const closed = new Promise((resolve) => rl.once("close", () => resolve("")));
  const answer = (await Promise.race([rl.question(q), closed])).trim();
  rl.close();
  return answer || defaultValue;
}

// ---------- detection ----------

async function readPkg() {
  const path = join(cwd, "package.json");
  if (!(await exists(path))) return null;
  return JSON.parse(await readFile(path, "utf8"));
}

function detectPackageManager() {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn";
  // 今の Bun はテキスト形式の bun.lock、1.2 より前はバイナリ形式の bun.lockb を作る
  if (["bun.lock", "bun.lockb"].some((file) => existsSync(join(cwd, file))))
    return "bun";
  return "npm";
}

async function detectFramework(pkg) {
  const deps = { ...pkg?.dependencies, ...pkg?.devDependencies };
  if (deps?.next) return "next";
  // Astro は Vite を内包するため vite が直接の依存に現れない
  if (deps?.astro) return "astro";
  if (deps?.vite) return "vite";
  return "unknown";
}

const RUNTIMES = ["react", "hono"];

/** 部品を React 版と Hono 版のどちらで書き出すか。--runtime、今の hisui.json、package.json の順に見る */
async function detectRuntime(pkg, args) {
  const flag = args.indexOf("--runtime");
  if (flag >= 0) {
    const runtime = args[flag + 1];
    if (!RUNTIMES.includes(runtime))
      throw new Error(`--runtime must be one of: ${RUNTIMES.join(", ")}`);
    return runtime;
  }
  if (await exists(join(cwd, CONFIG_FILE)))
    return (await loadConfig()).runtime ?? "react";
  const deps = { ...pkg?.dependencies, ...pkg?.devDependencies };
  return deps.hono && !deps.react ? "hono" : "react";
}

const CSS_CANDIDATES = {
  next: ["src/app/globals.css", "app/globals.css", "src/styles/globals.css"],
  astro: ["src/styles/global.css", "src/styles/index.css", "src/index.css"],
  default: ["src/index.css", "src/styles/index.css", "styles/index.css"],
};

async function detectCssPath(framework) {
  const candidates = CSS_CANDIDATES[framework] ?? CSS_CANDIDATES.default;
  for (const c of candidates) {
    if (await exists(join(cwd, c))) return c;
  }
  return candidates[0];
}

async function detectAliases(framework, pkg) {
  let basePrefix = "@/";
  let baseTarget = "src";
  const alias = (await sourceTsconfigs())
    .map(({ json }) => findAlias(json))
    .find(Boolean);
  if (alias) {
    basePrefix = alias[0].replace("*", "");
    baseTarget = alias[1][0].replace(/\/?\*$/, "").replace(/^\.\/?/, "");
  } else {
    const found = findImportsAliases(pkg);
    if (found) return { ...found, fromImports: true };
  }
  // Next.js without src/ uses "" as base
  const hasSrc = await exists(join(cwd, "src"));
  if (framework === "next" && !hasSrc) baseTarget = "";
  return {
    aliases: {
      ui: `${basePrefix}components/ui`,
      lib: `${basePrefix}lib`,
    },
    paths: {
      ui: baseTarget ? `${baseTarget}/components/ui` : "components/ui",
      lib: baseTarget ? `${baseTarget}/lib` : "lib",
    },
  };
}

/** コメントを、同じ長さの空白に替える。文字列の中の "@/*" や "//" はそのまま残す */
function blankComments(text) {
  return text.replace(
    /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (m) => (m[0] === '"' ? m : m.replace(/[^\n]/g, " ")),
  );
}

/** コメントと末尾のカンマがある JSON を読む。読めなければ null */
function parseJsonc(text) {
  const clean = blankComments(text).replace(
    /"(?:\\.|[^"\\])*"|,(?=\s*[}\]])/g,
    (m) => (m === "," ? "" : m),
  );
  try {
    return JSON.parse(clean);
  } catch {
    return null;
  }
}

/** "@/*" のような別名。[名前, 指す先の配列] を返す */
function findAlias(json) {
  return Object.entries(json?.compilerOptions?.paths ?? {}).find(
    ([key, targets]) =>
      key.endsWith("/*") &&
      targets.length > 0 &&
      // このパッケージの外を指すものは、部品の置き場所にできない
      !targets[0].startsWith("../"),
  );
}

/** package.json の imports のうち、"#/*" のように * を含むもの。dir は * より前のフォルダ */
function importsPatterns(pkg) {
  return Object.entries(pkg?.imports ?? {}).flatMap(([key, value]) => {
    const targets = [value].flat().filter((t) => typeof t === "string");
    const match = /^\.\/(?:([^*]*)\/)?\*/.exec(targets[0] ?? "");
    if (!key.endsWith("*") || !match) return [];
    return [{ prefix: key.slice(0, -1), dir: match[1] ?? "", targets }];
  });
}

/** ui/ と lib/ を指せる別名を imports から探す。どちらかでも指せなければ null */
function findImportsAliases(pkg) {
  const patterns = importsPatterns(pkg);
  const root = patterns.find(({ prefix }) => prefix === "#/" || prefix === "#");
  const base = root?.dir ?? "src";
  const aliases = {};
  const paths = {};
  for (const [name, sub] of [
    ["ui", "components/ui"],
    ["lib", "lib"],
  ]) {
    const path = base ? `${base}/${sub}` : sub;
    // "#/components/ui/*" と "#/*" の両方があれば、近いほうを使う
    const [nearest] = patterns
      .filter(({ dir }) => !dir || `${path}/`.startsWith(`${dir}/`))
      .sort((a, b) => b.dir.length - a.dir.length);
    if (!nearest) return null;
    const rest = nearest.dir ? path.slice(nearest.dir.length + 1) : path;
    aliases[name] = `${nearest.prefix}${rest}`.replace(/\/$/, "");
    paths[name] = path;
  }
  return { aliases, paths };
}

/** imports が、この指定をこのファイルに解決するか。* を含むものは、前が一番長いものが使われる */
function importsResolve(pkg, specifier, file) {
  const exact = pkg.imports[specifier];
  if (exact) return [exact].flat().includes(file);
  const [match] = importsPatterns(pkg)
    .filter(({ prefix }) => specifier.startsWith(prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length);
  const rest = specifier.slice(match?.prefix.length);
  return !!match?.targets.some((t) => t.replaceAll("*", rest) === file);
}

/**
 * imports は拡張子や index.ts を補わないので、"#/*": "./src/*.ts" だけでは部品のフォルダを指せない。
 * 足りない指定を package.json に書き足す。
 */
async function ensurePackageImports({ aliases, paths }) {
  const pkg = await readPkg();
  const added = {};
  if (!importsResolve(pkg, `${aliases.ui}/x`, `./${paths.ui}/x/index.ts`))
    added[`${aliases.ui}/*`] = `./${paths.ui}/*/index.ts`;
  // lib/ には利用側のファイルもあるので、* にせず、書き出す slot.ts だけを足す
  if (!importsResolve(pkg, `${aliases.lib}/slot`, `./${paths.lib}/slot.ts`))
    added[`${aliases.lib}/slot`] = `./${paths.lib}/slot.ts`;
  const keys = Object.keys(added);
  if (keys.length === 0) return;

  // ui/button.tsx のようなファイルがあると、書き足した指定で今の import が解決できなくなる
  const uiDir = join(cwd, paths.ui);
  const files = (await exists(uiDir)) ? await readdir(uiDir) : [];
  if (keys.some((k) => k in pkg.imports) || files.some((f) => /\.[jt]sx?$/.test(f))) {
    warn("could not update package.json. Add this to imports yourself:");
    for (const k of keys) log(`    "${k}": "${added[k]}"`);
    return;
  }
  const path = join(cwd, "package.json");
  const indent = /^\{\s*?\n([ \t]+)/.exec(await readFile(path, "utf8"))?.[1] ?? 2;
  pkg.imports = { ...added, ...pkg.imports };
  await writeFile(path, JSON.stringify(pkg, null, indent) + "\n");
  ok(`added ${keys.map((k) => `"${k}"`).join(", ")} to imports in package.json`);
}

async function readTsconfig(name) {
  const raw = await readFile(join(cwd, name), "utf8");
  return { name, raw, json: parseJsonc(raw) };
}

/**
 * src/ の型検査に使う tsconfig。tsconfig.json と、そこから references で分かれたもの。
 * Vite のひな形では、src/ に効くのは tsconfig.json ではなく tsconfig.app.json
 */
async function sourceTsconfigs() {
  const root = ["tsconfig.json", "jsconfig.json"].find((name) =>
    existsSync(join(cwd, name)),
  );
  if (!root) return [];
  const configs = [await readTsconfig(root)];
  for (const { path = "" } of configs[0].json?.references ?? []) {
    const name = path.replace(/^\.\//, "");
    // ほかのフォルダのものは、別のパッケージの設定なので触らない
    if (!/^[^/]+\.json$/.test(name) || !existsSync(join(cwd, name))) continue;
    const config = await readTsconfig(name);
    const include = config.json?.include ?? (config.json?.files ? [] : ["**/*"]);
    if (include.some((glob) => /^(\.\/)?(src(\/|$)|\*\*)/.test(glob)))
      configs.push(config);
  }
  return configs;
}

/** extends で読み込む、手元の設定ファイルに別名があるか */
async function inheritsAlias(json) {
  for (const path of [json?.extends ?? []].flat()) {
    if (!/^\.\/[^/]+$/.test(path)) continue;
    const name = path.endsWith(".json") ? path : `${path}.json`;
    if (!existsSync(join(cwd, name))) continue;
    const base = await readTsconfig(name);
    if (findAlias(base.json) || (await inheritsAlias(base.json))) return true;
  }
  return false;
}

/** 元の書式とコメントを残したまま、compilerOptions.paths に 1 行足す */
function insertPath(raw, json, entry) {
  const options = json.compilerOptions;
  const [open, text, isEmpty] = options?.paths
    ? [/"paths"\s*:\s*\{/, entry, Object.keys(options.paths).length === 0]
    : options
      ? [
          /"compilerOptions"\s*:\s*\{/,
          `"paths": { ${entry} }`,
          Object.keys(options).length === 0,
        ]
      : [
          /\{/,
          `"compilerOptions": { "paths": { ${entry} } }`,
          Object.keys(json).length === 0,
        ];
  const match = open.exec(blankComments(raw));
  const at = match.index + match[0].length;
  const indent = /^\s*\n([ \t]+)/.exec(raw.slice(at))?.[1];
  const added = `${indent ? `\n${indent}` : " "}${text}${isEmpty ? " " : ","}`;
  return raw.slice(0, at) + added + raw.slice(at);
}

/**
 * `@/*` の paths が無い tsconfig（Vite や Astro のひな形など）に書き足す。
 * これが無いと配布したコンポーネントの import が解決できない。
 * baseUrl は TypeScript 7.0 で廃止された。paths は tsconfig の位置を基準に解決されるので、無くてよい。
 */
async function ensureTsconfigPaths() {
  const configs = await sourceTsconfigs();
  const [key, targets] = configs
    .map(({ json }) => findAlias(json))
    .find(Boolean) ?? ["@/*", ["./src/*"]];
  const entry = `${JSON.stringify(key)}: [${targets.map((t) => JSON.stringify(t)).join(", ")}]`;
  for (const { name, raw, json } of configs) {
    if (findAlias(json) || (await inheritsAlias(json))) continue;
    const next = json && insertPath(raw, json, entry);
    // 書き足したあとも読めることを確かめてから保存する
    if (!next || !findAlias(parseJsonc(next))) {
      warn(`could not update ${name}. Add this to compilerOptions yourself:`);
      log(`    "paths": { ${entry} }`);
      continue;
    }
    await writeFile(join(cwd, name), next);
    ok(`added "${key}" paths to ${name}`);
  }
}

// ---------- config ----------

async function loadConfig() {
  const path = join(cwd, CONFIG_FILE);
  if (!(await exists(path))) {
    throw new Error(
      `${CONFIG_FILE} not found. Run \`npx hisui-ui init\` first.`,
    );
  }
  const config = JSON.parse(await readFile(path, "utf8"));
  if (!RUNTIMES.includes(config.runtime ?? "react"))
    throw new Error(
      `unknown runtime "${config.runtime}" in ${CONFIG_FILE}. Use one of: ${RUNTIMES.join(", ")}`,
    );
  return config;
}

async function writeConfig(config) {
  await writeFile(
    join(cwd, CONFIG_FILE),
    JSON.stringify(config, null, 2) + "\n",
  );
}

// ---------- transform ----------

function transformImports(content, aliases) {
  return content
    .replace(/@\/components\/ui\//g, `${aliases.ui}/`)
    .replace(/@\/lib\//g, `${aliases.lib}/`);
}

/**
 * トークンブロック側の @import のうち、マージ先の CSS が既に持っているものを取り除く。
 * 判定は `@import "..."` の指定先が一致するかどうかで行う。
 */
function dropDuplicateImports(tokens, existingCss) {
  const importRe = /@import\s+["']([^"']+)["'][^;]*;/g;
  const existing = new Set(
    [...existingCss.matchAll(importRe)].map((m) => m[1]),
  );
  if (existing.size === 0) return tokens;
  return tokens
    .split("\n")
    .filter((line) => {
      const m = line.match(/^\s*@import\s+["']([^"']+)["']/);
      return !(m && existing.has(m[1]));
    })
    .join("\n")
    .trim();
}

/** global css から見た ui/styles/ の相対パス */
function stylesImportBase(config) {
  const rel = relative(
    dirname(join(cwd, config.css)),
    join(cwd, config.paths.ui, "styles"),
  ).replaceAll("\\", "/");
  return rel.startsWith(".") ? rel : `./${rel}`;
}

/** src/index.css の @import を、利用側の global css から見たパスに書き換える */
function transformGlobalCss(content, config) {
  return content.replaceAll(
    '"./components/ui/styles/',
    `"${stylesImportBase(config)}/`,
  );
}

/**
 * @import はほかのルールより前に書く必要があるので、先頭にある
 * コメント・@charset・@import・@layer 宣言の直後に入れる。
 */
function insertImports(css, block) {
  const head =
    /^(?:\s+|\/\*[\s\S]*?\*\/|@charset[^;{}]*;|@import\s+(?:url\([^)]*\)|"[^"]*"|'[^']*')[^;{}]*;|@layer[^;{}]*;)+/;
  const leading = css.match(head)?.[0] ?? "";
  // 末尾のコメントは次のルールの説明なので、最後の宣言の直後で区切る
  const end = leading
    .replace(/\/\*[\s\S]*?\*\//g, (c) => " ".repeat(c.length))
    .trimEnd().length;
  const before = css.slice(0, end).trim();
  const after = css.slice(end).trim();
  return [before, block.trim(), after].filter(Boolean).join("\n\n") + "\n";
}

function resolveTargetPath(sourcePath, config) {
  // sourcePath like "src/components/ui/button/button.tsx" or "src/lib/utils.ts" or "src/index.css"
  if (sourcePath.startsWith("src/components/ui/")) {
    const rest = sourcePath.replace("src/components/ui/", "");
    return join(cwd, config.paths.ui, rest);
  }
  if (sourcePath.startsWith("src/lib/")) {
    const rest = sourcePath.replace("src/lib/", "");
    return join(cwd, config.paths.lib, rest);
  }
  if (sourcePath === "src/index.css") {
    return join(cwd, config.css);
  }
  return join(cwd, sourcePath);
}

// ---------- install ----------

// ビルドのときだけ使うもの。0.3.0 以前の CLI も registry/init.json の dependencies を読むので、
// 目録は分けず、ここで見分ける
const BUILD_DEPS = ["tailwindcss", "@tailwindcss/vite"];

async function installDeps(deps, pm, { dev = false } = {}) {
  if (deps.length === 0) return;
  const args = [
    pm === "npm" ? "install" : "add",
    // bun は -d、ほかは -D
    ...(dev ? [pm === "bun" ? "-d" : "-D"] : []),
    ...deps,
  ];
  log(`\n→ ${pm} ${args.join(" ")}`);
  await run(pm, args);
}

// ---------- registry ----------

/** runtime を書いていない hisui.json は React */
function fetchManifest(name, runtime) {
  const dir = runtime === "hono" ? "registry/hono" : "registry";
  return fetchJSON(`${REGISTRY_BASE}/${dir}/${name}.json`);
}

/** Hono 版がまだ無い部品を頼まれたら、何も書き出さずに理由を出す */
function checkAvailable(names, index) {
  const reasons = names
    .filter((name) => index.unavailable?.[name])
    .map((name) => `  ${name}: ${index.unavailable[name]}`);
  if (reasons.length > 0)
    throw new Error(`not available for Hono:\n${reasons.join("\n")}`);
}

async function resolveRegistryDeps(names, runtime) {
  const seen = new Set();
  const result = [];
  async function walk(name) {
    if (seen.has(name)) return;
    seen.add(name);
    const m = await fetchManifest(name, runtime);
    for (const dep of m.registryDependencies ?? []) {
      await walk(dep);
    }
    result.push(m);
  }
  for (const n of names) await walk(n);
  return result;
}

// ---------- legacy files ----------

/**
 * 旧形式 (ui/<name>.tsx) が残っていると、`@/components/ui/<name>` は
 * ui/<name>/index.ts より先にそちらへ解決され、追加した部品が使われない。
 * 利用側が手を入れている可能性があるので、確認なしでは消さない。
 */
async function handleLegacyFiles(manifests, config) {
  const legacy = [];
  for (const m of manifests) {
    if (m.type !== "registry:ui") continue;
    const path = join(cwd, config.paths.ui, `${m.name}.tsx`);
    if (await exists(path)) legacy.push(path);
  }
  if (legacy.length === 0) return;

  log("");
  warn("old single-file primitives found:");
  for (const path of legacy) log(`    ${path.replace(cwd + "/", "")}`);
  log(
    "  Imports resolve to these files before <name>/index.ts, so the new version is NOT used while they exist.",
  );

  const interactive = input.isTTY && output.isTTY && !process.env.CI;
  if (interactive) {
    log("  Any local changes in them will be lost if you delete them.");
    const answer = await prompt(
      `Delete ${legacy.length} old file(s)? (y/N)`,
      "n",
    );
    if (/^y(es)?$/i.test(answer)) {
      for (const path of legacy) {
        await rm(path);
        ok(`deleted ${path.replace(cwd + "/", "")}`);
      }
      return;
    }
  }
  warn("kept the old files. Move your changes over and delete them yourself.");
}

// ---------- global css ----------

/** ui/styles/ が global css から読まれていないと、部品の色や余白が出ない */
async function warnMissingStyles(manifests, config) {
  if (!manifests.some((m) => m.name === "styles")) return;
  const cssPath = join(cwd, config.css);
  const css = (await exists(cssPath)) ? await readFile(cssPath, "utf8") : "";
  const base = stylesImportBase(config);
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const missing = ["index.css", "tailwind.css"].filter(
    (f) => !code.includes(`${base}/${f}`),
  );
  if (missing.length === 0) return;

  log("");
  warn(`${config.css} does not import the hisui styles. Add these at the top:`);
  for (const f of missing) log(`    @import "${base}/${f}";`);
  if (css.includes(TOKEN_MARKER_START) && /^\.dark\b/m.test(code)) {
    log(
      '  Then remove the old tokens between the hisui-ui:tokens markers (keep its @import lines),\n  and switch dark mode from class="dark" to data-theme="dark".',
    );
  }
}

// ---------- commands ----------

async function cmdInit(args) {
  // hisui.json を上書きする前に読む
  const runtime = await detectRuntime(await readPkg(), args);
  if (await exists(join(cwd, CONFIG_FILE))) {
    const overwrite = await prompt(
      `${CONFIG_FILE} already exists. Overwrite? (y/N)`,
      "n",
    );
    if (!/^y/i.test(overwrite)) {
      warn("aborted");
      return;
    }
  }

  const pkg = await readPkg();
  if (!pkg) {
    err("package.json not found in cwd. Run `npm init` first.");
    process.exit(1);
  }

  const framework = await detectFramework(pkg);
  log(`detected framework: ${framework}`);
  log(`runtime: ${runtime}`);

  const cssDefault = await detectCssPath(framework);
  const cssPath = await prompt("global css path", cssDefault);

  const { aliases, paths, fromImports } = await detectAliases(framework, pkg);
  log(`aliases: ui=${aliases.ui}, lib=${aliases.lib}`);
  log(`paths:   ui=${paths.ui}, lib=${paths.lib}`);

  if (fromImports) await ensurePackageImports({ aliases, paths });
  else await ensureTsconfigPaths();

  const pm = detectPackageManager();
  log(`package manager: ${pm}`);

  const config = {
    // hisui.json に残る URL なので、HISUI_REGISTRY の一時的な取得元は使わない
    $schema: `${DEFAULT_REGISTRY}/registry/schema.json`,
    framework,
    // 書かなければ React
    ...(runtime === "hono" && { runtime }),
    css: cssPath,
    aliases,
    paths,
    packageManager: pm,
  };
  await writeConfig(config);
  ok(`wrote ${CONFIG_FILE}`);

  // Fetch init manifest + base files
  const initManifest = await fetchManifest("init", runtime);
  for (const file of initManifest.files) {
    const target = resolveTargetPath(file.target ?? file.path, config);
    const url = `${REGISTRY_BASE}/${file.path}`;
    const content = await fetchText(url);

    if (file.path === "src/index.css") {
      // insert import block (idempotent via markers)
      let existing = "";
      if (await exists(target)) existing = await readFile(target, "utf8");
      const re = new RegExp(
        `${TOKEN_MARKER_START.replace(/[/*]/g, "\\$&")}[\\s\\S]*?${TOKEN_MARKER_END.replace(/[/*]/g, "\\$&")}\\n?`,
        "g",
      );
      const hadDarkClass = (existing.match(re) ?? []).some((b) =>
        /^\.dark\b/m.test(b),
      );
      existing = existing.replace(re, "");
      // 既に同じ @import を持つ CSS (astro add tailwind 済み等) にそのまま
      // マージすると二重に入る。既存側にある @import はブロックから落とす。
      const tokens = dropDuplicateImports(
        transformGlobalCss(content.trim(), config),
        existing,
      );
      const block = `${TOKEN_MARKER_START}\n${tokens}\n${TOKEN_MARKER_END}\n`;
      const merged = insertImports(existing, block);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, merged);
      ok(`added hisui imports to ${config.css}`);
      if (hadDarkClass) {
        warn(
          'dark mode now follows data-theme="dark" instead of class="dark". Update your theme switcher.',
        );
      }
    } else {
      const transformed = transformImports(content, aliases);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, transformed);
      ok(`wrote ${target.replace(cwd + "/", "")}`);
    }
  }

  // Next は Vite を使わない。Tailwind の組み込みは、Next のひな形の設定のまま動く
  const deps = initManifest.dependencies.filter(
    (dep) => framework !== "next" || dep !== "@tailwindcss/vite",
  );
  // -D は dependencies にあるものも移すので、すでに入れてあるものは場所を変えない。
  // Astro は本体が dependencies にあり、devDependencies を入れずにビルドすることがあるので分けない
  const isDev = (dep) =>
    framework !== "astro" &&
    BUILD_DEPS.includes(dep) &&
    !pkg.dependencies?.[dep];
  await installDeps(deps.filter((dep) => !isDev(dep)), pm);
  await installDeps(deps.filter(isDev), pm, { dev: true });
  ok("init complete");
}

async function cmdAdd(names) {
  const config = await loadConfig();
  const pm = config.packageManager ?? detectPackageManager();

  let targets = names;
  if (names.includes("--all")) {
    const index = await fetchManifest("index", config.runtime);
    targets = index.items.map((i) => i.name);
    const skipped = Object.keys(index.unavailable ?? {});
    if (skipped.length > 0)
      warn(`not available for Hono, skipped: ${skipped.join(", ")}`);
  } else if (config.runtime === "hono") {
    checkAvailable(names, await fetchManifest("index", config.runtime));
  }
  if (targets.length === 0) {
    err("usage: hisui add <name...> | hisui add --all");
    process.exit(1);
  }

  log(`resolving: ${targets.join(", ")}`);
  const manifests = await resolveRegistryDeps(targets, config.runtime);
  log(`will install: ${manifests.map((m) => m.name).join(", ")}`);

  const allDeps = new Set();
  for (const m of manifests) {
    for (const file of m.files) {
      const target = resolveTargetPath(file.target ?? file.path, config);
      const content = await fetchText(`${REGISTRY_BASE}/${file.path}`);
      const transformed = transformImports(content, config.aliases);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, transformed);
      ok(`wrote ${target.replace(cwd + "/", "")}`);
    }
    for (const d of m.dependencies ?? []) allDeps.add(d);
  }

  await handleLegacyFiles(manifests, config);
  await warnMissingStyles(manifests, config);

  await installDeps([...allDeps], pm);
  ok("add complete");
}

async function cmdList(args) {
  // init の前でも一覧を出せるようにする
  const { runtime } = (await exists(join(cwd, CONFIG_FILE)))
    ? await loadConfig()
    : {};
  const index = await fetchManifest("index", runtime);
  if (args.includes("--json")) {
    log(JSON.stringify(index, null, 2));
    return;
  }
  const verbose = args.includes("--verbose") || args.includes("-v");
  for (const item of index.items) {
    if (verbose) {
      const deps = (item.dependencies ?? []).join(", ") || "-";
      const regDeps = (item.registryDependencies ?? []).join(", ") || "-";
      log(`${item.name}\tdeps: ${deps}\tregistry: ${regDeps}`);
    } else {
      log(item.name);
    }
  }
}

// ---------- entry ----------

async function main() {
  const [, , cmd, ...rest] = process.argv;
  if (!cmd || cmd === "-h" || cmd === "--help") {
    log(`hisui-ui
usage:
  hisui init                 setup hisui.json + base files + styles
  hisui init --runtime hono  use Hono JSX instead of React (default when package.json
                             has hono and no react)
  hisui add <name...>        add primitives (deps auto-resolved)
  hisui add --all            add all primitives
  hisui list                 list all available primitives (one per line)
  hisui list --verbose       include dependencies and registry deps
  hisui list --json          print the full registry index as JSON
env:
  HISUI_REGISTRY             override registry base URL
`);
    return;
  }
  if (cmd === "init") return cmdInit(rest);
  if (cmd === "add") return cmdAdd(rest);
  if (cmd === "list" || cmd === "ls") return cmdList(rest);
  err(`unknown command: ${cmd}`);
  process.exit(1);
}

main().catch((e) => {
  err(e.message);
  process.exit(1);
});

#!/usr/bin/env node
// Hono 版の部品を src/hono/generated/ に書き出し、目録 registry/hono/ を作る。
// 部品の分け方は src/hono/parts.json、手で書いた部品は src/hono/ui/、CSS と素の JS は src/components/ui/ のものを使う
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import ts from "typescript";
import { toHono } from "./hono-transform.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const REACT = "src/components/ui";
const MANUAL = "src/hono/ui";
const GENERATED = "src/hono/generated";
const REGISTRY = "registry/hono";

const read = (path) => readFile(join(ROOT, path), "utf8");
const write = (path, text) => writeFile(join(ROOT, path), text);
const writeJson = (name, value) =>
  write(`${REGISTRY}/${name}.json`, JSON.stringify(value, null, 2) + "\n");
const list = async (path) =>
  existsSync(join(ROOT, path)) ? (await readdir(join(ROOT, path))).sort() : [];

const parts = JSON.parse(await read("src/hono/parts.json"));

async function checkParts() {
  const listed = [...parts.generate, ...parts.manual, ...Object.keys(parts.none)];
  const twice = listed.filter((name, i) => listed.indexOf(name) !== i);
  const actual = (await list(REACT)).filter((name) => name !== "styles");
  const missing = actual.filter((name) => !listed.includes(name));
  const unknown = listed.filter((name) => !actual.includes(name));
  if (twice.length + missing.length + unknown.length > 0)
    throw new Error(
      `src/hono/parts.json が ${REACT} と合わない。重複: ${twice} / 未記入: ${missing} / 部品が無い: ${unknown}`,
    );
}

/** 書き出すファイルと依存。path は hisui の中の場所、target は利用側での場所（src/components/ui を基準にする） */
async function describe(name) {
  // 生成した部品でも、hooks を使うファイルだけは手で書いて src/hono/ui に置ける（table）
  const own = new Map();
  for (const dir of [GENERATED, MANUAL])
    for (const file of await list(`${dir}/${name}`)) own.set(file, dir);
  const shared = (await list(`${REACT}/${name}`)).filter(
    (file) => /\.(ts|css)$/.test(file) && !own.has(file) && file !== "index.ts",
  );
  const files = [
    ...[...own].sort().map(([file, dir]) => ({ path: `${dir}/${name}/${file}`, target: `${REACT}/${name}/${file}` })),
    ...shared.map((file) => ({ path: `${REACT}/${name}/${file}` })),
  ];
  const dependencies = new Set();
  const registryDependencies = new Set();
  for (const { path } of files) {
    const text = await read(path);
    if (path.endsWith(".css") || text.includes("--hs-"))
      registryDependencies.add("styles");
    if (path.endsWith(".css")) continue;
    for (const { fileName } of ts.preProcessFile(text).importedFiles) {
      const sibling = fileName.match(/^(?:\.\.|@\/components\/ui)\/([^/]+)/);
      if (sibling) registryDependencies.add(sibling[1]);
      else if (!/^(\.|@\/lib\/|hono\/)/.test(fileName))
        dependencies.add(fileName.match(/^(@[^/]+\/)?[^/]+/)[0]);
    }
  }
  return {
    name,
    type: "registry:ui",
    files: files.map(({ path, target }) => ({
      path,
      ...(target && { target }),
      type: path.endsWith(".css") ? "registry:style" : "registry:ui",
    })),
    dependencies: [...dependencies].sort(),
    registryDependencies: [...registryDependencies].sort(),
  };
}

await checkParts();
for (const dir of [GENERATED, REGISTRY]) {
  await rm(join(ROOT, dir), { recursive: true, force: true });
  await mkdir(join(ROOT, dir), { recursive: true });
}

for (const name of parts.generate) {
  await mkdir(join(ROOT, GENERATED, name));
  const tsx = `${REACT}/${name}/${name}.tsx`;
  await write(`${GENERATED}/${name}/${name}.tsx`, toHono(await read(tsx), tsx));
  await write(`${GENERATED}/${name}/index.ts`, await read(`${REACT}/${name}/index.ts`));
}

// src/hono/ui にあるもの。hono-jsx のように、React 版に無いものも入る
const manual = await list(MANUAL);
const items = new Map();
for (const name of [...new Set([...parts.generate, ...manual])].sort())
  items.set(name, await describe(name));

// まだ配れない部品と、その理由。依存する部品が無いものも、そろうまで配らない
const unavailable = { ...parts.none };
for (const name of parts.manual)
  if (!items.has(name)) unavailable[name] = "Hono 版はまだありません";
for (let changed = true; changed; ) {
  changed = false;
  for (const [name, { registryDependencies }] of items) {
    const lacking = registryDependencies.find((dep) => dep in unavailable);
    if (!lacking) continue;
    unavailable[name] = `${lacking} の Hono 版がまだ無いため、使えません`;
    items.delete(name);
    changed = true;
    // 型検査で、無い部品の代わりに React 版が読まれないようにする
    await rm(join(ROOT, GENERATED, name), { recursive: true, force: true });
  }
}

for (const [name, item] of items) await writeJson(name, item);
await writeJson("styles", JSON.parse(await read("registry/styles.json")));
const init = JSON.parse(await read("registry/init.json"));
await writeJson("init", {
  ...init,
  files: init.files.map((file) =>
    file.path === "src/lib/slot.ts"
      ? { path: "src/hono/lib/slot.ts", target: file.path }
      : file,
  ),
});
await writeJson("index", {
  name: "hisui",
  items: [...items.values()].map(({ name, dependencies, registryDependencies }) => ({
    name,
    dependencies,
    registryDependencies,
  })),
  unavailable: Object.fromEntries(Object.entries(unavailable).sort()),
});
console.log(
  `generated ${parts.generate.length} hono primitives, ${items.size} in registry/hono, ${Object.keys(unavailable).length} unavailable`,
);

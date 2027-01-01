#!/usr/bin/env node
// packages/react と packages/hono を、npm に公開する形にする。
//   pnpm build:packages          dist/ と css/ を作る
//   pnpm build:packages --pack   続けて packages/.tarballs/ に .tgz を作る
// Hono 版のコンポーネントは React 版から作る。CSS は packages/css にあるものを、両方のパッケージに入れる
import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { toHono } from "./hono-transform.mjs";

process.chdir(new URL("..", import.meta.url).pathname);
const run = (command, ...args) => execFileSync(command, args, { stdio: "inherit" });

// React 版だけのコンポーネント。JS も CSS も Hono 版に入れない。Hono の画面で使うことになったら、ここから外す
const REACT_ONLY = {
  splitter: "使っているのが React の画面だけ",
  "tree-view": "使っているのが React の画面だけ",
};

const from = "packages/react/src/components";
const to = "packages/hono/src/components";
await rm(to, { recursive: true, force: true });
for (const name of await readdir(from)) {
  if (name in REACT_ONLY) {
    console.log(`Hono 版から除外: ${name}（${REACT_ONLY[name]}）`);
    continue;
  }
  await mkdir(`${to}/${name}`, { recursive: true });
  for (const file of await readdir(`${from}/${name}`)) {
    const path = `${from}/${name}/${file}`;
    const code = toHono(await readFile(path, "utf8"), path).replaceAll('"../hono-jsx"', '"../../jsx.js"');
    await writeFile(`${to}/${name}/${file}`, `// ${path} から作ったファイル。直接編集しない（pnpm build:packages）\n${code}`);
  }
}

for (const name of ["react", "hono"]) {
  for (const dir of ["dist", "css"]) await rm(`packages/${name}/${dir}`, { recursive: true, force: true });
  run("node_modules/.bin/tsc", "-p", `packages/${name}`);
  await cp("packages/css", `packages/${name}/css`, { recursive: true });
  // アイコンの形に Lucide を使っているので、そのライセンスの表記も入れる
  for (const file of ["LICENSE", "THIRD_PARTY_LICENSES"]) await cp(`packages/${file}`, `packages/${name}/${file}`);
}

const honoStyles = "packages/hono/css/styles.css";
let styles = await readFile(honoStyles, "utf8");
for (const name of Object.keys(REACT_ONLY)) {
  const rest = styles.replace(new RegExp(`^@import "\\./components/${name}\\.css".*\n`, "m"), "");
  if (rest === styles) throw new Error(`packages/css/styles.css に ${name}.css の @import がない`);
  styles = rest;
  await rm(`packages/hono/css/components/${name}.css`);
}
await writeFile(honoStyles, styles);

if (process.argv.includes("--pack")) {
  const target = new URL("../packages/.tarballs", import.meta.url).pathname;
  await rm(target, { recursive: true, force: true });
  await mkdir(target);
  for (const name of ["react", "hono"])
    run("pnpm", "--dir", `packages/${name}`, "pack", "--pack-destination", target);
}

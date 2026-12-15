// 2 つの画面で同じ操作をして、違うところだけを表示する。使い方は docs/components.md の「確かめ方」
//   node operate.mjs scenarios/dialog.mjs http://localhost:5451 http://localhost:5452 [名前の先頭]
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as playwright from "playwright";

const [, , file, before, after, only = ""] = process.argv;
// scenarios: { 名前: { path, steps: [[手順の名前, (page) => ...]] } } / snapshot: 画面の状態を文字列で返す関数（ブラウザで動く）
// modes: { 名前: { query, init } }。query は URL に足すもの、init は読み込む前にブラウザで動かす関数
const {
  scenarios,
  snapshot,
  modes = { normal: {} },
} = await import(pathToFileURL(resolve(file)).href);

async function trace(browser, base, { path, steps }, { query = "", init }) {
  const page = await browser.newPage({
    viewport: { width: 1100, height: 800 },
  });
  page.setDefaultTimeout(2500);
  const errors = new Set();
  page.on("pageerror", (error) => errors.add(error.message));
  if (init) await page.addInitScript(init);
  await page.goto(`${base}${path}${query}`);
  await page.waitForTimeout(330);
  const lines = [`start: ${await page.evaluate(snapshot)}`];
  for (const [name, run] of steps) {
    try {
      await run(page);
    } catch (error) {
      lines.push(`${name}: 操作できない ${error.message.split("\n")[0]}`);
      break;
    }
    await page.waitForTimeout(330);
    lines.push(`${name}: ${await page.evaluate(snapshot)}`);
  }
  if (errors.size) lines.push(`error: ${[...errors].join(" ; ")}`);
  await page.close();
  return lines;
}

let total = 0;
let different = 0;
const broken = new Set();

async function compare(browser, label, scenario, mode) {
  total++;
  // フォーカスの移動は、まれにタイミングで変わる。3 回までに 1 度も一致しなければ「違う」とする
  const seen = [new Set(), new Set()];
  let a, b;
  for (let i = 0; i < 3; i++) {
    a = await trace(browser, before, scenario, mode);
    b = await trace(browser, after, scenario, mode);
    seen[0].add(a.join("\n"));
    seen[1].add(b.join("\n"));
    if ([...seen[1]].some((text) => seen[0].has(text))) break;
    if (i < 2) continue;
    different++;
    const at = a.findIndex((line, index) => line !== b[index]);
    console.log(`違う ${label}\n   1 ${a[at]}\n   2 ${b[at]}`);
  }
  for (const line of a)
    if (line.includes("操作できない")) broken.add(`${label} ${line}`);
}

for (const name of ["chromium", "firefox", "webkit"]) {
  const browser = await playwright[name].launch();
  for (const [modeName, mode] of Object.entries(modes)) {
    const queue = Object.entries(scenarios).filter(([key]) =>
      key.startsWith(only),
    );
    const worker = async () => {
      for (let next; (next = queue.shift());)
        await compare(
          browser,
          `${name} / ${modeName} / ${next[0]}`,
          next[1],
          mode,
        );
    };
    await Promise.all(Array.from({ length: 6 }, worker));
  }
  await browser.close();
}
console.log(`${total} 件中 ${different} 件が違う`);
// 1 つ目の画面で操作できない手順は、スクリプトの側の間違い。違いが 0 件でも信用しない
if (broken.size)
  console.log(`1 つ目の画面で操作できなかった手順:\n${[...broken].join("\n")}`);

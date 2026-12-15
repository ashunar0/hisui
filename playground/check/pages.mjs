// 2 つの画面を 3 ブラウザの light / dark で開き、画素、HTML、フォーカスしたときの輪の違いを表示する
//   node pages.mjs http://localhost:5341/hono http://localhost:5340/hono
//   node pages.mjs "http://localhost:5451/?page=menu&case=basic&open" "http://localhost:5452/?page=menu&case=basic&open"
import pixelmatch from "pixelmatch";
import * as playwright from "playwright";
import { PNG } from "pngjs";

const [, , before, after] = process.argv;

// useId の連番は、サーバーが描いた回数で変わるので、出てきた順の番号に置き換える
function normalizeIds(html) {
  const ids = new Map();
  return html.replace(/:r[0-9a-v]+:|_R_\w*?_|_r_\w+?_/g, (id) => {
    if (!ids.has(id)) ids.set(id, `id${ids.size}`);
    return ids.get(id);
  });
}

async function read(page, address, theme) {
  const url = new URL(address);
  url.searchParams.set("theme", theme);
  await page.goto(url.href);
  await page.waitForSelector("main *");
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content:
      "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important }",
  });
  // 最初から開いた Menu などの位置が決まるまで待つ
  await page.waitForTimeout(300);
  const image = PNG.sync.read(await page.screenshot({ fullPage: true }));
  const html = await page.evaluate(
    () => document.querySelector("main").outerHTML,
  );
  const focus = await page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "main :is(button, a, input, textarea, select, summary, [tabindex])",
      ),
    ].map((element) => {
      element.focus({ preventScroll: true });
      const { outline, boxShadow } = getComputedStyle(element);
      const { scope, part } = element.dataset;
      return { name: `${scope}/${part}`, ring: `${outline} / ${boxShadow}` };
    }),
  );
  return { image, html: normalizeIds(html), focus };
}

for (const name of ["chromium", "firefox", "webkit"]) {
  const browser = await playwright[name].launch();
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });
    const a = await read(page, before, theme);
    const b = await read(page, after, theme);
    const { width, height } = a.image;
    const pixels =
      width === b.image.width && height === b.image.height
        ? pixelmatch(a.image.data, b.image.data, null, width, height, {
            threshold: 0,
          })
        : "大きさが違う";
    const rings = new Set(
      a.focus
        .filter(({ ring }, i) => ring !== b.focus[i]?.ring)
        .map((f) => f.name),
    );
    console.log(
      `${name} ${theme}: 画素の差 ${pixels} / HTML ${a.html === b.html ? "同じ" : "違う"} / 輪が違う部品 ${[...rings].join(", ") || "なし"}`,
    );
    await page.close();
  }
  await browser.close();
}

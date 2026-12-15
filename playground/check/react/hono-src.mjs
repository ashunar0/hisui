// Hono 版の部品を、目録（registry/hono/）のとおりに、利用側と同じ形で out に並べる。
// まだ無い部品は、何も描かない代わりのものにする。画面の一部に使っているだけのページも開けるようにするため
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

/** src は hisui の src のフォルダ */
export function writeHonoSrc(src, out) {
  const root = dirname(src);
  const manifest = (name) =>
    JSON.parse(readFileSync(join(root, `registry/hono/${name}.json`), "utf8"));
  rmSync(out, { recursive: true, force: true });
  cpSync(join(src, "screens"), join(out, "src/screens"), { recursive: true });
  // デモが cn を使う。部品には要らないので、目録には入っていない
  cpSync(join(src, "lib/utils.ts"), join(out, "src/lib/utils.ts"));

  const index = manifest("index");
  for (const name of ["init", ...index.items.map((item) => item.name)])
    for (const { path, target = path } of manifest(name).files) {
      mkdirSync(dirname(join(out, target)), { recursive: true });
      cpSync(join(root, path), join(out, target));
    }

  const missing = Object.keys(index.unavailable);
  // 無い部品を使うデモは、中身を空にする
  for (const file of readdirSync(join(out, "src/screens"), { recursive: true })) {
    const path = join(out, "src/screens", file);
    if (!path.endsWith(".tsx")) continue;
    const used = [
      ...readFileSync(path, "utf8").matchAll(/"@\/components\/ui\/([^/"]+)/g),
    ].map(([, name]) => name);
    if (used.some((name) => missing.includes(name)))
      writeFileSync(path, "export default () => null;\n");
  }
  for (const name of missing) {
    const tsx = join(src, `components/ui/${name}/${name}.tsx`);
    if (!existsSync(tsx)) continue;
    const exported = [
      ...readFileSync(tsx, "utf8").matchAll(
        /^export (?:(?:const|function) (\w+)|\{([^}]+)\})/gm,
      ),
    ].flatMap(([, one, many]) => one ?? many.split(",").map((s) => s.trim()).filter(Boolean));
    const dir = join(out, "src/components/ui", name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, "index.ts"),
      [
        "const missing = new Proxy(() => null, { get: () => missing });",
        ...exported.map((name) => `export { missing as ${name} };`),
      ].join("\n"),
    );
  }
  return join(out, "src");
}

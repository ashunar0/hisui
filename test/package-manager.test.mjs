import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CLI = join(ROOT, "bin/hisui.mjs");

let server;
let registry;
let binDir;

before(async () => {
  // GitHub ではなく、このリポジトリのファイルを配る
  server = createServer(async (req, res) => {
    try {
      res.end(await readFile(join(ROOT, new URL(req.url, "http://localhost").pathname)));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  registry = `http://127.0.0.1:${server.address().port}`;

  // 本物の代わりに、呼ばれたコマンドを記録するだけのものを PATH の先頭に置く
  binDir = await mkdtemp(join(tmpdir(), "hisui-bin-"));
  for (const pm of ["bun", "pnpm", "yarn", "npm"]) {
    await writeFile(
      join(binDir, pm),
      `#!/bin/sh\necho "${pm} $*" >> installs.log\n`,
      { mode: 0o755 },
    );
  }
});

after(async () => {
  server.close();
  await rm(binDir, { recursive: true, force: true });
});

async function createProject(t, files) {
  const dir = await mkdtemp(join(tmpdir(), "hisui-project-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const pkg = { name: "app", devDependencies: { vite: "^8.0.0" } };
  await writeFile(join(dir, "package.json"), JSON.stringify(pkg));
  for (const [name, content] of Object.entries(files))
    await writeFile(join(dir, name), content);
  return dir;
}

async function runCli(dir, ...args) {
  const child = spawn(process.execPath, [CLI, ...args], {
    cwd: dir,
    env: {
      ...process.env,
      HISUI_REGISTRY: registry,
      PATH: `${binDir}${delimiter}${process.env.PATH}`,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let out = "";
  child.stdout.on("data", (chunk) => (out += chunk));
  child.stderr.on("data", (chunk) => (out += chunk));
  const code = await new Promise((resolve) => child.on("close", resolve));
  assert.equal(code, 0, out);
}

/** 実行されたインストールのコマンドを、パッケージ名を除いて返す */
async function installCommands(dir) {
  const lines = (await readFile(join(dir, "installs.log"), "utf8")).trim();
  return lines.split("\n").map((line) => line.match(/^\w+ \w+(?: -[dD])?/)[0]);
}

const CASES = [
  { lockfile: "bun.lock", pm: "bun", commands: ["bun add", "bun add -d"] },
  { lockfile: "bun.lockb", pm: "bun", commands: ["bun add", "bun add -d"] },
  { lockfile: "pnpm-lock.yaml", pm: "pnpm", commands: ["pnpm add", "pnpm add -D"] },
  { lockfile: "yarn.lock", pm: "yarn", commands: ["yarn add", "yarn add -D"] },
  { lockfile: "package-lock.json", pm: "npm", commands: ["npm install", "npm install -D"] },
  { lockfile: null, pm: "npm", commands: ["npm install", "npm install -D"] },
];

for (const { lockfile, pm, commands } of CASES) {
  test(`init: ${lockfile ?? "ロックファイルなし"} なら ${pm} を使う`, async (t) => {
    const dir = await createProject(t, lockfile ? { [lockfile]: "" } : {});
    await runCli(dir, "init");
    const config = JSON.parse(await readFile(join(dir, "hisui.json"), "utf8"));
    assert.equal(config.packageManager, pm);
    assert.deepEqual(await installCommands(dir), commands);
  });
}

test("init: $schema は、package.json と同じバージョンのタグにある schema.json を指す", async (t) => {
  const dir = await createProject(t, {});
  await runCli(dir, "init");
  const config = JSON.parse(await readFile(join(dir, "hisui.json"), "utf8"));
  const { version } = JSON.parse(await readFile(join(ROOT, "package.json"), "utf8"));
  const base = `https://raw.githubusercontent.com/ashunar0/hisui/v${version}/`;
  assert.ok(config.$schema.startsWith(base), config.$schema);
  // タグに入るファイルが、このリポジトリにあること
  JSON.parse(await readFile(join(ROOT, config.$schema.slice(base.length)), "utf8"));
});

test("add: hisui.json に packageManager が無ければ、bun.lock から bun と判定する", async (t) => {
  const config = {
    framework: "vite",
    css: "src/index.css",
    aliases: { ui: "@/components/ui", lib: "@/lib" },
    paths: { ui: "src/components/ui", lib: "src/lib" },
  };
  const dir = await createProject(t, {
    "bun.lock": "",
    "hisui.json": JSON.stringify(config),
  });
  await runCli(dir, "add", "combobox");
  assert.deepEqual(await installCommands(dir), ["bun add"]);
});

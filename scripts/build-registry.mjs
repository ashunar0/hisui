#!/usr/bin/env node
import { access, readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const UI_DIR = join(ROOT, "src/components/ui");
// 部品ではなく、共通の土台（トークンなど）が入っているフォルダ
const STYLES_DIR_NAME = "styles";
const REGISTRY_DIR = join(ROOT, "registry");

const IMPORT_RE = /import\s+(?:type\s+)?(?:[^"']+?\s+from\s+)?["']([^"']+)["']/g;

const NPM_IGNORE = new Set(["react", "react-dom", "react/jsx-runtime"]);

// 部品の CSS が共通で使う土台。部品の CSS を持つ primitive は、これを registryDependencies に持つ
const STYLES_FILES = [
  { path: "src/components/ui/styles/index.css", type: "registry:style" },
  { path: "src/components/ui/styles/tokens.css", type: "registry:style" },
  { path: "src/components/ui/styles/tailwind.css", type: "registry:style" },
  { path: "src/components/ui/styles/part.css", type: "registry:style" },
];

const BASE_FILES = [
  { path: "src/lib/utils.ts" },
  { path: "src/lib/slot.ts" },
  ...STYLES_FILES,
  // 利用側の global css に入れる @import。パスは CLI が hisui.json に合わせて書き換える
  { path: "src/index.css" },
];

const BASE_DEPS = [
  "clsx",
  "tailwind-merge",
  "tailwindcss",
  "@tailwindcss/vite",
  "@fontsource-variable/wix-madefor-text",
];

function npmPkgFromSpecifier(spec) {
  if (spec.startsWith("@")) {
    const [scope, name] = spec.split("/");
    return name ? `${scope}/${name}` : scope;
  }
  return spec.split("/")[0];
}

async function parseImports(filePath) {
  const src = await readFile(filePath, "utf8");
  const deps = new Set();
  const registryDeps = new Set();
  let m;
  IMPORT_RE.lastIndex = 0;
  while ((m = IMPORT_RE.exec(src)) !== null) {
    const spec = m[1];
    if (spec.startsWith("@/components/ui/")) {
      const name = spec.replace("@/components/ui/", "").split("/")[0];
      registryDeps.add(name);
    } else if (/^\.\.\/[^./]+(\/[^/]+)?$/.test(spec)) {
      // sibling primitive (e.g. "../dialog"、1 つのファイルだけを使うなら "../input/input.css" や "../portal/modal-stack")
      registryDeps.add(spec.split("/")[1]);
    } else if (spec.startsWith("@/lib/")) {
      // base file, skip
    } else if (spec.startsWith("@/") || spec.startsWith(".")) {
      // ignore other internal
    } else {
      const pkg = npmPkgFromSpecifier(spec);
      if (!NPM_IGNORE.has(pkg)) deps.add(pkg);
    }
  }
  return { deps: [...deps].sort(), registryDeps: [...registryDeps].sort() };
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function buildPrimitives() {
  const entries = await readdir(UI_DIR, { withFileTypes: true });
  const names = entries
    .filter((e) => e.isDirectory() && e.name !== STYLES_DIR_NAME)
    .map((e) => e.name)
    .sort();
  const items = [];
  for (const name of names) {
    const dir = `src/components/ui/${name}`;
    // <name>.tsx のほかの ts は、React に依存しない動き（dialog-behavior.ts など）
    const sources = [
      `${name}.tsx`,
      ...(await readdir(join(UI_DIR, name)))
        .filter((f) => f.endsWith(".ts") && f !== "index.ts")
        .sort(),
    ];
    const imports = await Promise.all(
      sources.map((f) => parseImports(join(UI_DIR, name, f))),
    );
    const deps = [...new Set(imports.flatMap((i) => i.deps))].sort();
    const registryDeps = [
      ...new Set(imports.flatMap((i) => i.registryDeps)),
    ].filter((d) => d !== name);
    const files = sources.map((f) => ({
      path: `${dir}/${f}`,
      type: "registry:ui",
    }));
    // 見た目を CSS に切り出した primitive は、<name>.css も一緒に配り、共通の土台に依存する
    if (await exists(join(UI_DIR, name, `${name}.css`))) {
      files.push({ path: `${dir}/${name}.css`, type: "registry:style" });
      registryDeps.push("styles");
    } else if (
      (await readFile(join(UI_DIR, name, `${name}.tsx`), "utf8")).includes("--hs-")
    ) {
      // TSX からトークンを直接参照している primitive も、共通の土台に依存する
      registryDeps.push("styles");
    }
    registryDeps.sort();
    files.push({ path: `${dir}/index.ts`, type: "registry:ui" });
    const manifest = {
      name,
      type: "registry:ui",
      files,
      dependencies: deps,
      registryDependencies: registryDeps,
    };
    await writeFile(
      join(REGISTRY_DIR, `${name}.json`),
      JSON.stringify(manifest, null, 2) + "\n",
    );
    items.push({ name, dependencies: deps, registryDependencies: registryDeps });
  }
  return items;
}

async function buildInit() {
  const manifest = {
    name: "init",
    type: "registry:base",
    files: BASE_FILES,
    dependencies: BASE_DEPS,
    registryDependencies: [],
  };
  await writeFile(
    join(REGISTRY_DIR, "init.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
}

async function buildStyles() {
  const manifest = {
    name: "styles",
    type: "registry:style",
    files: STYLES_FILES,
    dependencies: [],
    registryDependencies: [],
  };
  await writeFile(
    join(REGISTRY_DIR, "styles.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
}

async function buildIndex(items) {
  const index = {
    name: "hisui",
    items: items.map(({ name, dependencies, registryDependencies }) => ({
      name,
      dependencies,
      registryDependencies,
    })),
  };
  await writeFile(
    join(REGISTRY_DIR, "index.json"),
    JSON.stringify(index, null, 2) + "\n",
  );
}

async function main() {
  await mkdir(REGISTRY_DIR, { recursive: true });
  await buildInit();
  await buildStyles();
  const items = await buildPrimitives();
  await buildIndex(items);
  console.log(`generated ${items.length} primitives + init + styles + index`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

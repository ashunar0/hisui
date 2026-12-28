// React 版の tsx を Hono 版に書き換える。構文木で場所を探し、その部分の文字だけを替えるので、コメントと整形は残る。
// 書き換え方を決めていない書き方が出てきたら例外にする（動かない部品を黙って配らないため）
import ts from "typescript";

// 使うとブラウザ側の状態や後始末が要る hooks は入れない。出てきたら、手で書く部品にする
const VALUES = new Set(["cloneElement", "createContext", "isValidElement", "useContext", "useId"]);

// 型の import 先と名前。../hono-jsx は src/hono/ui/hono-jsx
const TYPES = {
  ReactNode: ["hono/jsx", "Child"],
  CSSProperties: ["hono/jsx", "CSSProperties"],
  MouseEvent: ["hono/jsx", "MouseEvent"],
  ReactElement: ["../hono-jsx", "JSXElement"],
  ChangeEvent: ["hono/jsx", "Event"],
  ComponentProps: ["../hono-jsx", "ComponentProps"],
};

// HTMLAttributes<HTMLDivElement> などは ComponentProps<"div"> にする。
// React 版の props の型が ComponentProps にそろったら、消してよい
const ELEMENT_ATTRIBUTES = /^(\w*HTML|SVG)Attributes$/;
const TAGS = {
  Element: "div",
  HTMLElement: "div",
  HTMLAnchorElement: "a",
  HTMLButtonElement: "button",
  HTMLDivElement: "div",
  HTMLHeadingElement: "h2",
  HTMLHRElement: "hr",
  HTMLLIElement: "li",
  HTMLOListElement: "ol",
  HTMLParagraphElement: "p",
  HTMLSpanElement: "span",
  HTMLUListElement: "ul",
  SVGCircleElement: "circle",
  SVGSVGElement: "svg",
};

const ATTRIBUTES = {
  className: "class",
  htmlFor: "for",
  tabIndex: "tabindex",
  inputMode: "inputmode",
  // Hono JSX の checked は、最初に描いたときの値になる
  defaultChecked: "checked",
};
// そのまま使えるもの。readOnly は、部品が真か undefined だけを渡すので、HTML としては同じになる。
// onChange は、checkbox と radio なら React と同じときに届く（テキストの入力欄では、入力するたびに届く）
const KEEP_ATTRIBUTES = new Set(["viewBox", "readOnly", "onClick", "onChange"]);

/** file は、例外に書く名前 */
export function toHono(source, file) {
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const edits = [];
  const replace = (node, text) =>
    edits.push({ start: node.getStart(tree), end: node.getEnd(), text });
  const fail = (node, message) => {
    const { line } = tree.getLineAndCharacterOfPosition(node.getStart(tree));
    throw new Error(
      `${file}:${line + 1} ${message}。scripts/hono-transform.mjs に足すか、src/hono/parts.json で manual に移す`,
    );
  };

  function importFromReact(node) {
    const { importClause } = node;
    const named = importClause?.namedBindings;
    if (!named || !ts.isNamedImports(named))
      fail(node, "react の import は { } の形だけに対応している");
    // import 先 → 名前。値を先に書く
    const imports = { "hono/jsx": new Set(), "../hono-jsx": new Set() };
    const types = { "hono/jsx": new Set(), "../hono-jsx": new Set() };
    for (const element of named.elements) {
      const name = element.name.text;
      if (element.propertyName)
        fail(element, "as で名前を変えた import には対応していない");
      if (!importClause.isTypeOnly && !element.isTypeOnly) {
        if (!VALUES.has(name)) fail(element, `${name} は書き換えられない`);
        imports["hono/jsx"].add(name);
        continue;
      }
      const type = TYPES[ELEMENT_ATTRIBUTES.test(name) ? "ComponentProps" : name];
      if (!type) fail(element, `型 ${name} の書き換え方が決まっていない`);
      types[type[0]].add(type[1]);
    }
    const lines = Object.keys(imports).flatMap((from) => {
      const values = [...imports[from]];
      const names = [...types[from]];
      if (values.length)
        return `import { ${[...values, ...names.map((t) => `type ${t}`)].join(", ")} } from "${from}";`;
      return names.length
        ? `import type { ${names.join(", ")} } from "${from}";`
        : [];
    });
    replace(node, lines.join("\n"));
  }

  // (event: MouseEvent<HTMLButtonElement>) => event.currentTarget.closest(...) のような関数。
  // hono/jsx のイベントの型は要素を持たないので、currentTarget を使う所で型を付ける
  function typeCurrentTarget(node) {
    for (const { name, type } of node.parameters) {
      if (
        !type ||
        !ts.isTypeReferenceNode(type) ||
        type.typeName.getText(tree) !== "MouseEvent"
      )
        continue;
      const element = type.typeArguments?.[0].getText(tree);
      replace(type, "MouseEvent");
      const search = (child) => {
        if (
          ts.isPropertyAccessExpression(child) &&
          child.name.text === "currentTarget" &&
          child.expression.getText(tree) === name.getText(tree)
        )
          replace(child, `(${child.getText(tree)} as ${element})`);
        else ts.forEachChild(child, search);
      };
      search(node.body);
    }
  }

  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      const from = node.moduleSpecifier.text;
      if (from === "react") importFromReact(node);
      else if (/^(react-dom|recharts|lucide-react|@ark-ui\/)/.test(from))
        fail(node, `${from} は Hono で使えない`);
      return;
    }
    if (
      ts.isExpressionStatement(node) &&
      ts.isStringLiteral(node.expression) &&
      node.expression.text === "use client"
    ) {
      // 後ろの空行も消す
      const rest = source.slice(node.getEnd()).match(/^\s*/)[0].length;
      edits.push({ start: node.getStart(tree), end: node.getEnd() + rest, text: "" });
      return;
    }
    if (ts.isArrowFunction(node)) typeCurrentTarget(node);
    if (ts.isTypeReferenceNode(node)) {
      const name = node.typeName.getText(tree);
      if (ELEMENT_ATTRIBUTES.test(name)) {
        const element = node.typeArguments?.[0].getText(tree);
        if (!TAGS[element]) fail(node, `${name}<${element}> の要素名が分からない`);
        replace(node, `ComponentProps<"${TAGS[element]}">`);
        return;
      }
      // ReactNode → Child、ChangeEvent<HTMLInputElement> → Event
      if (TYPES[name] && TYPES[name][1] !== name) {
        replace(node, TYPES[name][1]);
        return;
      }
    }
    if (
      ts.isPropertyAccessExpression(node) &&
      node.name.text === "nativeEvent"
    ) {
      // Hono JSX のイベントは、はじめから素の Event
      edits.push({ start: node.expression.getEnd(), end: node.getEnd(), text: "" });
    }
    // 要素に直接書いた属性。部品に渡す props（asChild など）は見ない。Comp は asChild で "button" にもなる
    if (ts.isJsxAttribute(node) && /[A-Z]/.test(node.name.getText(tree))) {
      const tag = node.parent.parent.tagName.getText(tree);
      const name = node.name.getText(tree);
      if (/^[a-z]/.test(tag) || tag === "Comp") {
        if (ATTRIBUTES[name]) replace(node.name, ATTRIBUTES[name]);
        else if (!KEEP_ATTRIBUTES.has(name))
          fail(node, `属性 ${name} の書き換え方が決まっていない`);
      }
    }
    // 要素に広げる props を作っている所（radio-group）
    if (
      ts.isPropertyAssignment(node) &&
      ["className", "htmlFor", "tabIndex", "defaultChecked"].includes(
        node.name.getText(tree),
      )
    )
      replace(node.name, ATTRIBUTES[node.name.getText(tree)]);
    ts.forEachChild(node, visit);
  }
  visit(tree);

  let result = source;
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start))
    result = result.slice(0, start) + text + result.slice(end);
  return result;
}

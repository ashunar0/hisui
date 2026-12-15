import { mergeProps } from "@zag-js/core";
import { cloneElement, isValidElement, type Child } from "hono/jsx";
import { computed } from "hono/jsx/signal";
import {
  read,
  useElementRef,
  useOnce,
  type ComponentProps,
  type JSXElement,
  type Ref,
} from "../hono-jsx";

type Props = Record<string, unknown>;

/** 部品が受け取る props。asChild なら、要素を作らずに、子の要素に属性を付ける */
export type PartProps<Tag extends string> = ComponentProps<Tag> & {
  asChild?: boolean;
};

const isHandler = (name: string) => name.startsWith("on");

// Hono と React で同じ。単位を付けない数値の style
const UNITLESS =
  /^(?:a|border-im|column(?:-c|s)|flex(?:$|-[^b])|grid-(?!.*gap)(?:ar|[^a])|font-w|li|or|sca|st|ta|wido|z)|ty$/;

function toStyle(style: object): Record<string, string> {
  const entries = Object.entries(style)
    .filter(([, value]) => value != null)
    .map(([key, value]) => {
      const name = key.startsWith("--")
        ? key
        : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      const unit =
        typeof value === "number" && !name.startsWith("--") && !UNITLESS.test(name)
          ? "px"
          : "";
      return [name, `${value}${unit}`];
    });
  return Object.fromEntries(entries);
}

function toAttribute(name: string, value: unknown) {
  // 偽の値に意味がある属性。そのまま渡すと、ブラウザ側では "" か属性なしになる
  if (typeof value === "boolean" && /^(aria-|spellcheck$)/i.test(name))
    return String(value);
  return value === false || value === null ? undefined : value;
}

/** イベントを除いた属性。style は、変わったものだけを書けるように分ける */
function toAttributes(props: Props) {
  const attributes: Props = {};
  for (const name in props)
    if (name !== "style" && !isHandler(name))
      attributes[name === "className" ? "class" : name] = toAttribute(
        name,
        props[name],
      );
  return { attributes, style: toStyle((props.style as object) ?? {}) };
}

function write(element: HTMLElement, name: string, value: unknown) {
  if (name === "value" || name === "checked")
    (element as unknown as Props)[name] = value ?? (name === "value" ? "" : false);
  if (value === undefined) element.removeAttribute(name);
  else element.setAttribute(name, value === true ? "" : String(value));
}

const toClasses = (value: unknown) =>
  typeof value === "string" ? value.split(/\s+/).filter(Boolean) : [];

/** 変わった名前だけを渡す */
function eachChange(before: Props, after: Props, run: (name: string) => void) {
  for (const name in after) if (before[name] !== after[name]) run(name);
  for (const name in before) if (!(name in after)) run(name);
}

/**
 * Zag の属性を付けた要素を作る。部品の本体で、毎回同じ順番に呼ぶ（中で signal を使う）。
 *
 * Hono には最初の属性だけを渡し、そのあとの変化は、ここで要素に直接書く。理由は 2 つ。
 * - 部品を描き直さずに済む（項目が 200 個ある一覧で、矢印キーを押すたびに全部を描き直さない）
 * - Zag は、位置（--x など）を要素の style に直接書く。Hono に style を渡すと、変わったときに全部を消して書き直す
 */
export function usePart(
  tag: string,
  getProps: () => object,
  { asChild, children, ref, ...own }: object & {
    asChild?: boolean;
    children?: Child;
    role?: string;
    [name: `data-${string}`]: unknown;
    // 部品ごとに要素の型が違うので、ここでは見ない
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ref?: Ref<any>;
  },
): JSXElement | null {
  const child =
    asChild && isValidElement(children)
      ? (children as unknown as JSXElement & { props: Props })
      : undefined;
  const merged = computed<Props>(() => {
    const zag = getProps() as Props;
    const given = Object.fromEntries(
      Object.entries(own).map(([name, value]) => [name, read(value)]),
    );
    return {
      ...mergeProps(zag, given),
      // 別の部品の asChild で包まれると、外側の部品の値が props で届き、CSS が当たらなくなる
      "data-scope": zag["data-scope"],
      "data-part": zag["data-part"],
    };
  });
  const childProps = computed(() => child?.props ?? {});

  const first = useOnce(() => toAttributes(merged.peek()));
  const handlers = useOnce(() => new Map<string, (event: Event) => void>());
  const props: Props = { ...first.attributes };
  // 子の class が変わると Hono が全体を書き直すので、class だけは今の値を渡す
  const now = merged.peek();
  if (now.class || now.className) props.class = now.class ?? now.className;
  // Hono は、select に value があると、描き直すたびに最初の値を書き戻す。最初の選択は option の selected で表す
  if (tag === "select") delete props.value;
  const style = Object.entries(first.style);
  if (style.length > 0)
    props.style = style.map(([name, value]) => `${name}:${value}`).join(";");
  for (const name of Object.keys(merged.peek()).filter(isHandler)) {
    // いつも同じ関数を渡し、呼ばれたときに最新のものを読む
    if (!handlers.has(name))
      handlers.set(name, (event) =>
        (merged.peek()[name] as ((event: Event) => void) | undefined)?.(event),
      );
    props[name] = handlers.get(name);
  }

  const elementRef = useElementRef<HTMLElement>(
    (child?.props.ref as Ref<HTMLElement> | undefined) ?? ref,
    (element) => {
      let before = first;
      return merged.subscribe((next) => {
        const after = toAttributes(next);
        eachChange(before.attributes, after.attributes, (name) => {
          // asChild の子が自分で付けた class を消さないように、変わった分だけを入れ替える
          if (name === "class") {
            element.classList.remove(...toClasses(before.attributes.class));
            element.classList.add(...toClasses(after.attributes.class));
            return;
          }
          // asChild の子に直接書いた属性は、そちらを優先する
          if (childProps.peek()[name] === undefined)
            write(element, name, after.attributes[name]);
        });
        eachChange(before.style, after.style, (name) =>
          element.style.setProperty(name, after.style[name] ?? null),
        );
        before = after;
      });
    },
  );

  if (asChild && !child) return null;
  // ref は、ほかの属性が付いたあとに呼ばれるように最後に書く
  if (!child) {
    const Tag = tag as "div";
    return (
      <Tag {...props} ref={elementRef}>
        {children}
      </Tag>
    );
  }
  const { className, ...rest } = child.props;
  return cloneElement(child, {
    ...mergeProps(props, className === undefined ? rest : { ...rest, class: className }),
    ref: elementRef,
  } as never) as JSXElement;
}

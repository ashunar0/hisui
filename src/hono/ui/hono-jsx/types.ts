// hono/jsx に無い、部品の props を書くための型。使い方は React の同じ名前の型にそろえている
import type { Child, CSSProperties, RefObject } from "hono/jsx";
// hono/jsx の JSX は、属性に signal を渡せることが型に入っていない
import type { JSX } from "hono/jsx/jsx-runtime";
import type { ReadonlySignal } from "hono/jsx/signal";

/** <Icon /> のような、JSX で書いた要素 */
export type JSXElement = JSX.Element;

/** 部品が受け取る ref。関数は、後片付けの関数を返してもよい */
export type Ref<E> =
  | ((element: E | null) => void | (() => void))
  | RefObject<E | null>;

// hono/jsx の属性の型は、どんな名前も any で受ける。そのまま Omit などに渡すと、
// ほかの属性の型もすべて any になるので、名前の決まっている属性だけを取り出す
type Known<T> = {
  [K in keyof T as string extends K ? never : number extends K ? never : K]: T[K];
};

// 真偽の値は、ブラウザ側で "" か属性なしになるので受けない。"true" / "false" で渡す
type AriaValue = string | number | undefined;
type AriaName =
  | "activedescendant" | "atomic" | "autocomplete" | "busy" | "checked"
  | "colcount" | "colindex" | "colspan" | "controls" | "current"
  | "description" | "details" | "disabled" | "errormessage"
  | "expanded" | "flowto" | "haspopup" | "hidden" | "invalid"
  | "keyshortcuts" | "level" | "live" | "modal"
  | "multiline" | "multiselectable" | "orientation" | "owns" | "placeholder"
  | "posinset" | "pressed" | "readonly" | "relevant" | "required"
  | "roledescription" | "rowcount" | "rowindex" | "rowspan" | "selected"
  | "setsize" | "sort" | "valuemax" | "valuemin" | "valuenow" | "valuetext";

type ElementOf<T> = T extends keyof HTMLElementTagNameMap
  ? HTMLElementTagNameMap[T]
  : T extends keyof SVGElementTagNameMap
    ? SVGElementTagNameMap[T]
    : Element;

// hono/jsx の型に無いものと、型を変えるもの
type Own<E> = {
  children?: Child;
  // 次の 5 つは、部品が自分の値と合わせるので、signal は受けない
  id?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  className?: string | ReadonlySignal<string | undefined>;
  ref?: Ref<E>;
  role?: string;
  onToggle?: (event: Event) => void;
  onCancel?: (event: Event) => void;
  onClose?: (event: Event) => void;
  onLoad?: (event: Event) => void;
  onError?: (event: Event) => void;
} & { [K in AriaName as `aria-${K}`]?: AriaValue | ReadonlySignal<AriaValue> };

// 部品が Field の値と合わせて計算するので、signal は受けない
type OwnControl = {
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
};

type OwnSvg = {
  [K in "width" | "height" | "fill" | "stroke"]?: string | number;
};

type OwnOf<T> = Own<ElementOf<T>> &
  (T extends "input" | "textarea" | "select" | "fieldset"
    ? OwnControl
    : unknown) &
  (T extends "svg" | "path" | "circle" ? OwnSvg : unknown);

type ElementProps<T extends string> = Omit<
  Known<JSX.IntrinsicElements["div"]> & Known<JSX.IntrinsicElements[T]>,
  keyof OwnOf<T> | "readonly"
> &
  OwnOf<T>;

/** 要素（"button" など）か、部品（typeof Dialog.Root など）の props */
export type ComponentProps<T> = T extends (props: infer P) => unknown
  ? P
  : T extends string
    ? ElementProps<T>
    : never;

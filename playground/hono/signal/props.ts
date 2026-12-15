import type { JSX } from "hono/jsx";
import type { ReadonlySignal } from "hono/jsx/signal";

/** 値でも signal でも受け取る props */
export type MaybeSignal<T> = T | ReadonlySignal<T>;

const isSignal = <T>(value: MaybeSignal<T>): value is ReadonlySignal<T> =>
  typeof value === "object" && value !== null && "peek" in value;

/** computed や effect の中で呼ぶと、signal の変化を追う */
export const read = <T>(value: MaybeSignal<T>): T =>
  isSignal(value) ? value.value : value;

// hono/jsx には ComponentProps が無い
export type Props<T extends keyof JSX.IntrinsicElements> =
  JSX.IntrinsicElements[T];

/** 利用側の ref。A と B の部品は、どちらもこの 2 つの形を受ける */
export type ElementRef<T> =
  | ((element: T | null) => void)
  | { current: T | null };

export function setRef<T>(ref: ElementRef<T> | undefined, element: T | null) {
  if (typeof ref === "function") ref(element);
  else if (ref) ref.current = element;
}

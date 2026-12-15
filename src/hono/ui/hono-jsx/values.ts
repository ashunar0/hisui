import type { ReadonlySignal } from "hono/jsx/signal";
import { read, useKeepFocus } from "./signal";

/** T の項目のうち、signal のものを値にした型 */
export type Values<T> = {
  readonly [K in keyof T]: T[K] extends ReadonlySignal<infer V> ? V : T[K];
};

/**
 * 利用側に渡すもの（Context の children と useSidebar）。React 版と同じ、ただの値に見えるオブジェクトを作る。
 * 項目を読んだときに signal を読むので、読んだ項目が変わったときだけ描き直される。
 * signal のまま渡すと、open ? a : b と書いたときに、型エラーも出ないまま、いつも a になる。
 * 部品の本体で呼ぶ
 */
export function useValues<T extends object>(source: T): Values<T> {
  useKeepFocus();
  const values = {};
  for (const key of Object.keys(source) as (keyof T)[])
    Object.defineProperty(values, key, {
      enumerable: true,
      get: () => read(source[key]),
    });
  return values as Values<T>;
}

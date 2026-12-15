import { computed, type ReadonlySignal } from "hono/jsx/signal";
import { useKeepFocus } from "../hono-jsx";

/**
 * Context の children に渡すもの。見た目は source.value と同じオブジェクトで、読んだ項目が変わったときだけ描き直される。
 * source.value をそのまま渡すと、関係の無い状態の変化でも描き直す。hono 5.0.3 は、複数の要素を返す部品を描き直すと
 * 要素を入れ直すことがあり、押している途中のクリックが届かない。
 * 部品の本体で、毎回同じ順番に呼ぶ（項目ごとに signal を作る）
 */
export function useFields<T extends object>(source: ReadonlySignal<T>): T {
  useKeepFocus();
  const fields = {};
  for (const [name, first] of Object.entries(source.peek())) {
    const key = name as keyof T;
    const field = computed(() => source.value[key]);
    // getItemState() のように状態を読む関数は、状態が変わるたびに描き直す。setValue() などは追わない
    const isReader = /^(get|is)[A-Z]/.test(name);
    const call = (...args: unknown[]) =>
      ((isReader ? source.value : source.peek())[key] as (...args: unknown[]) => unknown)(...args);
    Object.defineProperty(fields, name, {
      enumerable: true,
      get: typeof first === "function" ? () => call : () => field.value,
    });
  }
  return fields as T;
}

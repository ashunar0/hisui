// 動く部品で共通の、signal の小さな関数。use で始まるものは、部品の本体で、毎回同じ順番に呼ぶ
import { computed, signal, type ReadonlySignal } from "hono/jsx/signal";
import type { Ref } from "./types";

/** 値でも signal でも受け取る props */
export type MaybeSignal<T> = T | ReadonlySignal<T>;

const isSignal = <T>(value: MaybeSignal<T>): value is ReadonlySignal<T> =>
  typeof value === "object" && value !== null && "peek" in value;

/** 値を読む。signal なら、computed や effect の中で呼ぶと変化を追う */
export const read = <T>(value: MaybeSignal<T>): T =>
  isSignal(value) ? value.value : value;

/** 最初に 1 回だけ作り、描き直しても同じものを返す */
export function useOnce<T>(create: () => T): T {
  const held = signal<{ value?: { current: T } }>({}).peek();
  return (held.value ??= { current: create() }).current;
}

/** 最初に渡された値。フォームのリセットで戻す先に使う */
export const useInitial = <T>(value: MaybeSignal<T>): T =>
  useOnce(() => (isSignal(value) ? value.peek() : value));

/**
 * 利用側が制御することもある値（open / defaultOpen / onOpenChange など）。
 * value が undefined なら、部品が値を持つ。返す関数は、描き直す前に作ったハンドラから呼んでもよい
 */
export function useControllable<T>(
  value: MaybeSignal<T | undefined>,
  defaultValue: T,
  onChange: (next: T) => void,
): [current: ReadonlySignal<T>, set: (next: T) => void] {
  const own = signal(defaultValue);
  const current = computed(() => {
    const given = read(value);
    return given === undefined ? own.value : given;
  });
  const latestOnChange = computed(() => onChange);
  const set = useOnce(() => (next: T) => {
    if (Object.is(next, current.peek())) return;
    own.value = next;
    latestOnChange.peek()(next);
  });
  return [current, set];
}

/**
 * 要素が入ったときに attach を呼び、外されたあとに、attach が返した後片付けを呼ぶ ref を作る。
 * 利用側の ref にも要素を渡す。描き直すたびに新しい関数を ref に渡すと、
 * そのたびに後片付けが動いて開いているものが閉じるので、いつも同じ関数を返す
 */
export function useElementRef<E>(
  ref: Ref<E> | undefined,
  attach: (element: E) => () => void,
): (element: E) => () => void {
  const latestRef = computed(() => ref);
  return useOnce(() => (element: E) => {
    const detach = attach(element);
    const given = latestRef.peek();
    let detachGiven: (() => void) | void;
    if (typeof given === "function") {
      detachGiven = given(element) ?? (() => void given(null));
    } else if (given) {
      given.current = element;
      detachGiven = () => {
        given.current = null;
      };
    }
    return () => {
      detach();
      detachGiven?.();
    };
  });
}

/**
 * effect の中で、DOM を触る処理を渡す。戻り値は effect からそのまま返す。
 * effect は DOM の更新より先に動くことがあり、最初の描画では要素もまだ無いので、更新が終わるまで待つ。
 * run の中で読んだ signal は追われない。追うものは、呼ぶ前に読んで変数に入れる
 */
export function afterUpdate(run: () => void): () => void {
  let active = true;
  queueMicrotask(() => {
    if (active) run();
  });
  return () => {
    active = false;
  };
}

/**
 * 更新が終わってから、入力欄の中身を value に合わせる。入力のイベントのたびに呼ぶ。
 * Hono は値が変わったときしか入力欄に書かないので、利用側が変更を断ると、入力した文字が残る
 */
export function syncInput(
  input: HTMLInputElement,
  value: ReadonlySignal<string | number>,
): () => void {
  return afterUpdate(() => {
    const next = String(value.peek());
    if (input.value !== next) input.value = next;
  });
}

/**
 * 部品の本体で呼ぶと、描き直しで外れたフォーカスを戻す。hono 5.0.3 は、複数の要素を返す部品の後ろに別の要素があると、
 * 描き直すたびに要素を入れ直すので、押したボタンなどのフォーカスが外れる。children に何が並ぶか分からない部品で使う
 */
export function useKeepFocus() {
  if (typeof document === "undefined") return;
  const focused = document.activeElement as HTMLElement | null;
  queueMicrotask(() => {
    if (focused?.isConnected && document.activeElement === document.body)
      focused.focus({ preventScroll: true });
  });
}

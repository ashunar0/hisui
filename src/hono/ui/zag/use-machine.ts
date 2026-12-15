// Zag.js の machine を Hono の signal につなぐ。React では Ark UI がこの役をしている
import type { Machine, MachineSchema, Service } from "@zag-js/core";
import { createNormalizer, type PropTypes } from "@zag-js/types";
import { compact } from "@zag-js/utils";
import { VanillaMachine } from "@zag-js/vanilla";
import { useId } from "hono/jsx";
import {
  computed,
  effect,
  signal,
  type ReadonlySignal,
} from "hono/jsx/signal";
import { afterUpdate, read, useOnce, type MaybeSignal } from "../hono-jsx";

/** machine に渡す props。イベントのほかは、値でも signal でもよい */
export type MachineProps<P> = {
  [K in keyof P]?: K extends `on${string}` ? P[K] : MaybeSignal<P[K] | undefined>;
};

// Zag は React の名前で props を返す。Hono JSX で意味が変わるものだけ直す。
// focus と blur は、React では親まで伝わるが、DOM では伝わらない。伝わる focusin / focusout にする
const NAMES: Record<string, string> = {
  onFocus: "onFocusIn",
  onBlur: "onFocusOut",
  defaultValue: "value",
  defaultChecked: "checked",
  htmlFor: "for",
};

/**
 * connect に渡す normalizeProps。@zag-js/vanilla のものは使えない。イベント名を onkeydown のように
 * 小文字にするが、Hono JSX は on + 大文字で始まるものだけをイベントとして扱うため
 */
const normalizeProps = createNormalizer<PropTypes>(
  (props: Record<string, unknown>) => {
    const renamed: Record<string, unknown> = {};
    for (const name in props) renamed[NAMES[name] ?? name] = props[name];
    return renamed;
  },
);

/**
 * VanillaMachine は、props を 1 つ読むたびに machine.props() で全部の既定値を作り直す。
 * 項目が 200 個ある一覧では、矢印キー 1 回の時間のほとんどがこれになるので、props が変わるまで結果を使い回す
 */
function withCachedProps<T extends MachineSchema>(
  machine: Machine<T>,
  getProps: () => Partial<T["props"]>,
): Machine<T> {
  let given: Partial<T["props"]> | undefined;
  let resolved: T["props"];
  return {
    ...machine,
    props({ scope }) {
      if (given !== getProps()) {
        given = getProps();
        const props = compact(given);
        resolved = machine.props?.({ props, scope }) ?? props;
      }
      return resolved;
    },
  };
}

/**
 * machine を動かす。api は connect の結果の signal。部品の本体で api.value を読むと、状態が変わるたびに
 * その部品が描き直されるので、属性は usePart に、文字は computed に渡す
 */
export function useMachine<T extends MachineSchema, Api>(
  machine: Machine<T>,
  connect: (service: Service<T>, normalize: typeof normalizeProps) => Api,
  props: MachineProps<T["props"]>,
): { api: ReadonlySignal<Api>; service: Service<T> } {
  const id = useId();
  const latest = computed(
    () =>
      Object.fromEntries(
        Object.entries({ id, dir: "ltr", ...props }).map(([name, value]) => [name, read(value)]),
      ) as Partial<T["props"]>,
  );
  const instance = useOnce(() => {
    // 残りの props は withCachedProps から渡る
    const { id, ids, getRootNode }: Record<string, unknown> = latest.peek();
    return new VanillaMachine(
      withCachedProps(machine, () => latest.peek()),
      { id, ids, getRootNode } as Partial<T["props"]>,
    );
  });
  const changes = signal(0);
  const held = useOnce(() => ({ comparing: false }));

  // start は DOM を見るので、描画が終わってから呼ぶ
  effect(() => {
    const unsubscribe = instance.subscribe(() => {
      if (!held.comparing) changes.value++;
    });
    const cancel = afterUpdate(() => instance.start());
    return () => {
      cancel();
      unsubscribe();
      instance.stop();
    };
  });

  // open などを利用側が変えたとき、machine に見比べさせる。props は latest から読むので、渡すものは無い。
  // 変わった props は下の computed が見ているので、ここでの通知は数えない
  effect(() => {
    void latest.value;
    return afterUpdate(() => {
      held.comparing = true;
      instance.updateProps({});
      held.comparing = false;
    });
  });

  const api = computed(() => {
    void changes.value;
    void latest.value;
    return connect(instance.service, normalizeProps);
  });
  return { api, service: instance.service };
}

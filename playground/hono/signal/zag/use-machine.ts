// Zag.js の machine を Hono の signal につなぐ。React では Ark UI がこの役をしている。
// @zag-js/* のバージョンは、hisui が使っている @ark-ui/react の中の Zag と同じにする
import type { Machine, MachineSchema, Service } from "@zag-js/core";
import { createNormalizer, type PropTypes } from "@zag-js/types";
import { VanillaMachine } from "@zag-js/vanilla";
import { useId } from "hono/jsx";
import {
  computed,
  effect,
  signal,
  type ReadonlySignal,
} from "hono/jsx/signal";

type Props = Record<string, unknown>;

// Zag は React の名前で props を返す。Hono JSX で意味が変わるものだけ直す。
// focus と blur は、React では親まで伝わるが、DOM では伝わらない。伝わる focusin / focusout にする
const NAMES: Record<string, string> = {
  onFocus: "onFocusIn",
  onBlur: "onFocusOut",
  defaultValue: "value",
  defaultChecked: "checked",
  readOnly: "readonly",
};

const toCss = (style: object) =>
  Object.entries(style)
    .filter(([, value]) => value != null)
    .map(([name, value]) => {
      const property = name.startsWith("--")
        ? name
        : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      return `${property}:${value};`;
    })
    .join("");

function toHonoValue(name: string, value: unknown) {
  // Zag は、位置（--x など）を要素の style に直接書き込む。Hono は style の値が前と違うと全部消して書き直す。
  // オブジェクトは描き直すたびに別のものになるので、開いた Menu の位置が消えて左上に飛ぶ。
  // 文字列なら、中身が同じ間は書き直されない
  if (name === "style" && typeof value === "object" && value)
    return toCss(value);
  // 真偽の値をそのまま渡すと、ブラウザ側では "" か属性なしになる
  if (typeof value === "boolean" && name.startsWith("aria-"))
    return String(value);
  if (typeof value === "boolean" && name.startsWith("data-"))
    return value ? "" : undefined;
  return value;
}

/**
 * @zag-js/vanilla の normalizeProps は使えない。イベント名を onkeydown のように小文字にするが、
 * Hono JSX は on + 大文字で始まるものだけをイベントとして扱うため
 */
export const normalizeProps = createNormalizer<PropTypes>((props: Props) =>
  Object.fromEntries(
    Object.entries(props)
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => [NAMES[name] ?? name, toHonoValue(name, value)]),
  ),
);

/**
 * machine を動かし、connect の結果を signal で返す。
 * 状態が変わると、返した signal の .value を読んでいる部品だけが描き直される
 */
export function useMachine<T extends MachineSchema, Api>(
  machine: Machine<T>,
  connect: (service: Service<T>, normalize: typeof normalizeProps) => Api,
  props: Partial<T["props"]>,
): ReadonlySignal<Api> {
  const id = useId();
  const latest = computed(() => ({ id, ...props }));
  // signal(new VanillaMachine(...)) と書くと、描き直すたびに使わない machine を作ってしまう
  const held = signal<{ machine?: VanillaMachine<T> }>({}).peek();
  const instance = (held.machine ??= new VanillaMachine(machine, () =>
    latest.peek(),
  ));
  const version = signal(0);

  // start は DOM を見るので、描画が終わってから呼ぶ
  effect(() => {
    let active = true;
    let unsubscribe = () => {};
    queueMicrotask(() => {
      if (!active) return;
      unsubscribe = instance.subscribe(() => version.value++);
      instance.start();
      version.value++;
    });
    return () => {
      active = false;
      unsubscribe();
      instance.stop();
    };
  });

  // open などを利用側が変えたとき、machine に見比べさせる。
  // 公開されている updateProps は、呼ぶたびに前の props を包んで残すので使わない
  effect(() => {
    void latest.value;
    queueMicrotask(() => {
      if (instance.service.getStatus() === "Started") instance["callTrackers"]();
    });
  });

  return computed(() => {
    // どちらかが変わったら、connect し直す
    void version.value;
    void latest.value;
    return connect(instance.service, normalizeProps);
  });
}

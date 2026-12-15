import { useId, type Child } from "hono/jsx";
import { computed, effect, signal, type ReadonlySignal } from "hono/jsx/signal";
import {
  afterUpdate,
  useControllable,
  useElementRef,
  useOnce,
  type ComponentProps,
  type MaybeSignal,
  type Ref,
} from "../hono-jsx";
import {
  createHoverBehavior,
  type HoverBehavior,
  type HoverConfig,
} from "./hover-behavior";
import {
  createPopupBehavior,
  type PopupBehavior,
  type PopupConfig,
} from "./popup-behavior";
import "./popup.css";

// 基準の要素の近くに浮かせて出す部品（Popover、Tooltip、HoverCard）の、Hono 側の状態。
// 位置とアニメーションは popup.css、開閉の動きは popup-behavior.ts、マウスを乗せて出す動きは hover-behavior.ts

type Side = "top" | "bottom" | "left" | "right";
export type Placement = Side | `${Side}-start` | `${Side}-end`;

export type PopupRootProps = {
  /** Content の id。省略すると自動で付ける */
  id?: string;
  /** 値でも signal でもよい */
  open?: MaybeSignal<boolean | undefined>;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  /** 出す場所。余白が無ければ、反対側など収まる場所に出る */
  positioning?: { placement?: Placement };
  children?: Child;
};

export type Popup = PopupConfig & {
  open: ReadonlySignal<boolean>;
  placement?: Placement;
  behavior: PopupBehavior;
  /** 開閉を頼んだ回数。利用側が断ったときも、要素を open の値に戻すために数える */
  requests: ReadonlySignal<number>;
};

export function usePopup({
  id,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  positioning,
}: PopupRootProps): Popup {
  const generatedId = useId();
  const behavior = useOnce(createPopupBehavior);
  const requests = signal(0);
  const [open, setOpen] = useControllable(openProp, defaultOpen, (next) => {
    requests.value++;
    onOpenChange?.({ open: next });
  });
  return {
    id: id ?? generatedId,
    open,
    setOpen,
    placement: positioning?.placement,
    behavior,
    requests,
  };
}

/** open の値に合わせて content の要素を開閉する。戻り値を content の ref に渡す */
export function usePopupContent<E extends HTMLElement>(
  { id, open, requests, behavior }: Popup,
  ref: Ref<E> | undefined,
) {
  effect(() => {
    const isOpen = open.value;
    void requests.value;
    return afterUpdate(() => behavior.sync(isOpen, id));
  });
  return useElementRef(ref, (element: E) => behavior.attach(element, id));
}

export type HoverPopupRootProps = PopupRootProps & {
  /** マウスを乗せてから出るまでの時間（ミリ秒） */
  openDelay?: number;
  /** 離れてから閉じるまでの時間（ミリ秒） */
  closeDelay?: number;
  /** true にすると出さない */
  disabled?: boolean;
};

export type HoverPopup = Popup & { hover: HoverBehavior };

/** マウスを乗せるかフォーカスすると出る部品（Tooltip と HoverCard）の状態 */
export function useHoverPopup({
  kind,
  openDelay,
  closeDelay,
  disabled = false,
  ...props
}: HoverPopupRootProps &
  Pick<HoverConfig, "kind" | "openDelay" | "closeDelay">): HoverPopup {
  const popup = usePopup(props);
  const { id, open, setOpen, behavior } = popup;
  const hover = useOnce(createHoverBehavior);
  // computed は、open が変わったときと、描き直したときに作り直される。描き直さずに open だけが
  // 変わることも、open が同じまま disabled などが変わることもあるので、両方で effect を動かす
  const config = computed<HoverConfig>(() => ({
    id,
    open: open.value,
    setOpen,
    kind,
    openDelay,
    closeDelay,
    disabled,
  }));
  effect(() => {
    const next = config.value;
    return afterUpdate(() => {
      // update は、要素の開閉のあとに呼ぶ。先に呼ぶと、閉じるときに基準の要素へ戻したフォーカスで、
      // また開く。この effect は Content の effect より先に動くので、開閉もここで済ませる。
      // 同じ値で 2 回呼んでも、2 回目は何もしない
      behavior.sync(next.open, id);
      hover.update(next);
    });
  });
  effect(() => hover.dispose);
  return { ...popup, hover };
}

/** Trigger に付けるイベント。利用側のものを先に呼ぶ */
export function hoverTriggerEvents(
  hover: HoverBehavior,
  props: ComponentProps<"button">,
) {
  return {
    onPointerEnter(event) {
      props.onPointerEnter?.(event);
      hover.onPointerEnter(event);
    },
    onPointerLeave(event) {
      props.onPointerLeave?.(event);
      hover.onPointerLeave(event);
    },
    onPointerDown(event) {
      props.onPointerDown?.(event);
      hover.onPointerDown(event);
    },
    onClick(event) {
      props.onClick?.(event);
      hover.onClick();
    },
    // React の onFocus / onBlur と違い、Hono のものは中の要素の分が届かない
    onFocusIn(event) {
      props.onFocusIn?.(event);
      hover.onFocus(event);
    },
    onFocusOut(event) {
      props.onFocusOut?.(event);
      hover.onBlur(event);
    },
  } satisfies ComponentProps<"button">;
}

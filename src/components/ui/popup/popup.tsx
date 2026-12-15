"use client";

import {
  useId,
  useLayoutEffect,
  useReducer,
  useState,
  type ComponentProps,
  type ReactNode,
  type RefObject,
} from "react";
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

// 基準の要素の近くに浮かせて出す部品（Popover、Tooltip、HoverCard）の、React 側の状態。
// 位置とアニメーションは popup.css、開閉の動きは popup-behavior.ts、マウスを乗せて出す動きは hover-behavior.ts

type Side = "top" | "bottom" | "left" | "right";
export type Placement = Side | `${Side}-start` | `${Side}-end`;

export type PopupRootProps = {
  /** Content の id。省略すると自動で付ける */
  id?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  /** 出す場所。余白が無ければ、反対側など収まる場所に出る */
  positioning?: { placement?: Placement };
  children?: ReactNode;
};

export type Popup = PopupConfig & {
  open: boolean;
  placement?: Placement;
  behavior: PopupBehavior;
  /** setOpen を呼んだ回数。利用側が開閉を断ったときも、要素を open の値に戻すために数える */
  requests: number;
};

export function usePopup({
  id,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  positioning,
}: PopupRootProps): Popup {
  const generatedId = useId();
  const [behavior] = useState(createPopupBehavior);
  const [openState, setOpenState] = useState(defaultOpen);
  const [requests, countRequest] = useReducer((count: number) => count + 1, 0);
  const open = openProp ?? openState;
  return {
    id: id ?? generatedId,
    open,
    setOpen(next) {
      if (next === open) return;
      setOpenState(next);
      countRequest();
      onOpenChange?.({ open: next });
    },
    placement: positioning?.placement,
    behavior,
    requests,
  };
}

/** open の値に合わせて content の要素を開閉する */
export function usePopupContent(
  { id, open, requests, behavior }: Popup,
  contentRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    if (contentRef.current) return behavior.attach(contentRef.current, id);
  }, [behavior, contentRef, id]);
  // 描き直すたびに呼ぶと、ブラウザが閉じてから toggle イベントが届くまでの間に、また開いてしまう
  useLayoutEffect(
    () => behavior.sync(open, id),
    [behavior, open, id, requests],
  );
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
  const { id, open, setOpen } = popup;
  const [hover] = useState(createHoverBehavior);
  useLayoutEffect(() =>
    hover.update({ id, open, setOpen, kind, openDelay, closeDelay, disabled }),
  );
  useLayoutEffect(() => hover.dispose, [hover]);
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
      hover.onPointerEnter(event.nativeEvent);
    },
    onPointerLeave(event) {
      props.onPointerLeave?.(event);
      hover.onPointerLeave(event.nativeEvent);
    },
    onPointerDown(event) {
      props.onPointerDown?.(event);
      hover.onPointerDown(event.nativeEvent);
    },
    onClick(event) {
      props.onClick?.(event);
      hover.onClick();
    },
    onFocus(event) {
      props.onFocus?.(event);
      hover.onFocus(event.nativeEvent);
    },
    onBlur(event) {
      props.onBlur?.(event);
      hover.onBlur(event.nativeEvent);
    },
  } satisfies ComponentProps<"button">;
}

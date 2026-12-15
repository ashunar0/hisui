import { useId, type Child } from "hono/jsx";
import { effect, signal, type ReadonlySignal } from "hono/jsx/signal";
import {
  afterUpdate,
  useControllable,
  useElementRef,
  useOnce,
  type MaybeSignal,
  type Ref,
} from "../hono-jsx";
import {
  createPopupBehavior,
  type PopupBehavior,
  type PopupConfig,
} from "./popup-behavior";
import "./popup.css";

// 基準の要素の近くに浮かせて出す部品（Popover、Tooltip、HoverCard）の、Hono 側の状態。
// 位置とアニメーションは popup.css、開閉の動きは popup-behavior.ts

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

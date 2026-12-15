"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

export type PortalProps = {
  children?: ReactNode;
  /** 描く先。既定は、Dialog の中ならその Dialog、外なら body の直下 */
  container?: RefObject<HTMLElement | null>;
  /** true にすると、移さずにその場に描く */
  disabled?: boolean;
};

/**
 * 候補一覧などを描く先。Dialog が自分の要素を渡す。
 * モーダルの <dialog> は最前面の層に出て、外にある要素を操作できなくするので、
 * body の直下に描くと後ろに隠れて押せなくなる
 */
export const PortalContainerContext = createContext<
  RefObject<HTMLElement | null> | undefined
>(undefined);

const subscribeNothing = () => () => {};

export function Portal({ children, container, disabled }: PortalProps) {
  const inherited = useContext(PortalContainerContext);
  const target = container ?? inherited;
  // ref の中身は描画のあとに入るので、ここで読むと入った時点で描き直される。サーバー側では null
  const node = useSyncExternalStore(
    subscribeNothing,
    () => target?.current ?? document.body,
    () => null,
  );
  if (disabled || !node) return children;
  return createPortal(children, node);
}

// 開いているモーダルの Dialog の、描く先の要素。開いた順に並び、最後が一番手前。
// Dialog の外に 1 つだけ置く Toaster が、一番手前の Dialog へ移るために見る
const openModals: HTMLElement[] = [];
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export const modalStack = {
  top: () => openModals.at(-1),
  add(element: HTMLElement) {
    openModals.push(element);
    notify();
  },
  remove(element: HTMLElement) {
    const index = openModals.indexOf(element);
    if (index < 0) return;
    openModals.splice(index, 1);
    notify();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

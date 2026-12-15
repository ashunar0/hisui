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

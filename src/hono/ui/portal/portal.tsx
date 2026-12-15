import { createContext, useContext, type Child } from "hono/jsx";
import { createPortal } from "hono/jsx/dom";
import { signal, type ReadonlySignal } from "hono/jsx/signal";
import { read, useOnce, type MaybeSignal } from "../hono-jsx";

export type PortalProps = {
  children?: Child;
  /** 描く先。値でも signal でもよい。既定は、Dialog の中ならその Dialog、外なら body の直下 */
  container?: MaybeSignal<HTMLElement | null>;
  /** true にすると、移さずにその場に描く */
  disabled?: boolean;
};

/**
 * 候補一覧などを描く先。Dialog などが、自分の中の要素を signal で渡す。
 * モーダルの <dialog> は最前面の層に出て、外にある要素を操作できなくするので、
 * body の直下に描くと後ろに隠れて押せなくなる
 */
export const PortalContainerContext = createContext<
  ReadonlySignal<HTMLElement | null> | undefined
>(undefined);

/** 部品の中に描く先を作る。layer を PortalContainerContext に、layerRef を描く先の要素の ref に渡す */
export function useLayer() {
  const layer = signal<HTMLElement | null>(null);
  const layerRef = useOnce(() => (element: HTMLElement | null) => {
    layer.value = element;
  });
  return { layer, layerRef };
}

export function Portal({ children, container, disabled }: PortalProps) {
  const inherited = useContext(PortalContainerContext);
  const target = container ?? inherited;
  // サーバーではその場に描く。ブラウザが描き直すときに移る
  if (disabled || typeof document === "undefined") return <>{children}</>;
  // 最初の描画では、描く先の要素がまだ無いことがある。signal に入った時点で描き直される
  const node = target === undefined ? document.body : read(target);
  return node && createPortal(children, node);
}

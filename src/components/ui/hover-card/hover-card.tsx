"use client";

import {
  createContext,
  useContext,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Slot } from "@/lib/slot";
import {
  hoverTriggerEvents,
  useHoverPopup,
  usePopupContent,
  type HoverPopup,
  type HoverPopupRootProps,
} from "../popup";
import { PortalContainerContext } from "../portal";
import "./hover-card.css";

// 素の <div popover="manual"> で作る。書いた場所に描くが、最前面に出るので切り取られない
const HoverCardContext = createContext<HoverPopup | null>(null);

function useHoverCard() {
  const context = useContext(HoverCardContext);
  if (!context) throw new Error("HoverCard の部品は HoverCard.Root の中に置く");
  return context;
}

function Root({
  openDelay = 150,
  closeDelay = 150,
  children,
  ...props
}: HoverPopupRootProps) {
  const card = useHoverPopup({ ...props, kind: "card", openDelay, closeDelay });
  return (
    <HoverCardContext.Provider value={card}>
      {children}
    </HoverCardContext.Provider>
  );
}

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

function Trigger({ asChild = false, ...props }: TriggerProps) {
  const { id, hover } = useHoverCard();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="hover-card"
      data-part="trigger"
      {...props}
      {...hoverTriggerEvents(hover, props)}
      data-popup-anchor={id}
    />
  );
}

function Content({
  ref,
  children,
  onPointerEnter,
  onPointerLeave,
  onBlur,
  ...props
}: Omit<ComponentProps<"div">, "id" | "popover">) {
  const card = useHoverCard();
  const { id, placement, hover } = card;
  const contentRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  usePopupContent(card, contentRef);
  return (
    <PortalContainerContext.Provider value={layerRef}>
      <div
        data-placement={placement}
        {...props}
        id={id}
        popover="manual"
        ref={(node) => {
          contentRef.current = node;
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        }}
        // マウスやフォーカスがカードへ移っても閉じないように、Trigger と同じ動きを付ける
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          hover.onPointerEnter(event.nativeEvent);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          hover.onPointerLeave(event.nativeEvent);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          hover.onBlur(event.nativeEvent);
        }}
        data-scope="hover-card"
        data-part="content"
      >
        {/* 中で開く候補一覧を描く先。最前面に出た要素の外に描くと、後ろに隠れる（Dialog と同じ） */}
        <div ref={layerRef} data-scope="hover-card" data-part="layer" />
        {children}
      </div>
    </PortalContainerContext.Provider>
  );
}

/** 基準の要素を指す矢印。Content の直下に置く */
function Arrow(props: ComponentProps<"div">) {
  return <div {...props} data-scope="hover-card" data-part="arrow" />;
}

/** 開閉の状態を読む */
function Context({
  children,
}: {
  children: (context: Pick<HoverPopup, "open" | "setOpen">) => ReactNode;
}) {
  const { open, setOpen } = useHoverCard();
  return children({ open, setOpen });
}

export const HoverCard = { Root, Trigger, Content, Arrow, Context };

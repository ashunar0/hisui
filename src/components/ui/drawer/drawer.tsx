"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Slot } from "@/lib/slot";
import { PortalContainerContext } from "../portal";
import {
  createDialogBehavior,
  type ClosedBy,
  type DialogBehavior,
  type DialogConfig,
} from "../dialog/dialog-behavior";
import "./drawer.css";

// 素の <dialog> で作る。見た目は drawer.css、開閉やフォーカスの動きは Dialog と同じ dialog-behavior.ts。
// ここは、open の値を持つことと、HTML を出すことだけをする
type Placement = "right" | "left" | "top" | "bottom";

type DrawerContextValue = Omit<DialogConfig, "role"> & {
  placement?: Placement;
  titleId: string;
  descriptionId: string;
  open: boolean;
  behavior: DialogBehavior;
  /** setOpen を呼んだ回数。利用側が開閉を断ったときも、<dialog> を open の値に戻すために数える */
  requests: number;
};

const DrawerContext = createContext<DrawerContextValue | null>(null);

function useDrawer() {
  const context = useContext(DrawerContext);
  if (!context) throw new Error("Drawer の部品は Drawer.Root の中に置く");
  return context;
}

type RootProps = {
  /** Content の id。Trigger の commandfor などもこれに合わせる。省略すると自動で付ける */
  id?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  /** false にすると、背景を操作できるまま開く */
  modal?: boolean;
  /** 出てくる辺。既定は right */
  placement?: Placement;
  /**
   * 閉じる操作。any は Esc と外側のクリック、closerequest は Esc だけ、none はどちらでも閉じない。
   * 既定は any。非モーダルは closerequest
   */
  closedby?: ClosedBy;
  children?: ReactNode;
};

function Root({
  id,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  placement,
  closedby = modal ? "any" : "closerequest",
  children,
}: RootProps) {
  const generatedId = useId();
  const contentId = id ?? generatedId;
  const [behavior] = useState(createDialogBehavior);
  const [openState, setOpenState] = useState(defaultOpen);
  const [requests, countRequest] = useReducer((count: number) => count + 1, 0);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (next === open) return;
    setOpenState(next);
    countRequest();
    onOpenChange?.({ open: next });
  };
  return (
    <DrawerContext.Provider
      value={{
        id: contentId,
        titleId: `${contentId}-title`,
        descriptionId: `${contentId}-description`,
        open,
        setOpen,
        modal,
        placement,
        closedby,
        behavior,
        requests,
      }}
    >
      {children}
    </DrawerContext.Provider>
  );
}

// command / commandfor は、React の型にまだ無い
const invoker = (command: "show-modal" | "close", id: string): object => ({
  command,
  commandfor: id,
});

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

function Trigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const drawer = useDrawer();
  const { id, open, modal, behavior } = drawer;
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      aria-haspopup="dialog"
      aria-expanded={open ? "true" : "false"}
      aria-controls={id}
      data-scope="drawer"
      data-part="trigger"
      // 非モーダルで開く command は無い
      {...(modal ? invoker("show-modal", id) : {})}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        behavior.onTriggerClick(event.nativeEvent, event.currentTarget, drawer);
      }}
    />
  );
}

function CloseTrigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const drawer = useDrawer();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="drawer"
      data-part="close-trigger"
      {...invoker("close", drawer.id)}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        drawer.behavior.onCloseTriggerClick(
          event.nativeEvent,
          event.currentTarget,
          drawer,
        );
      }}
    />
  );
}

function Content({
  ref,
  children,
  onCancel,
  onClose,
  onKeyDown,
  ...props
}: ComponentProps<"dialog">) {
  const drawer = useDrawer();
  const { id, placement, modal, open, behavior, requests } = drawer;
  const contentRef = useRef<HTMLDialogElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (contentRef.current) return behavior.attach(contentRef.current);
  }, [behavior]);
  // 描き直すたびに呼ぶと、<form method="dialog"> で閉じてから close イベントが届くまでの間に、また開いてしまう
  useLayoutEffect(
    () => behavior.sync(open, { id, modal }),
    [behavior, open, id, modal, requests],
  );

  // React は command イベントを扱わないので、直接受ける
  useEffect(() => {
    const element = contentRef.current;
    const onCommand = (event: Event) => behavior.onCommand(event, drawer);
    element?.addEventListener("command", onCommand);
    return () => element?.removeEventListener("command", onCommand);
  });

  return (
    <PortalContainerContext.Provider value={layerRef}>
      <dialog
        id={id}
        aria-labelledby={props["aria-label"] ? undefined : drawer.titleId}
        aria-describedby={drawer.descriptionId}
        closedby={drawer.closedby}
        data-placement={placement}
        {...props}
        ref={(node) => {
          contentRef.current = node;
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        }}
        onCancel={(event) => {
          onCancel?.(event);
          behavior.onCancel(event.nativeEvent, drawer);
        }}
        onClose={(event) => {
          onClose?.(event);
          behavior.onClose(event.nativeEvent, drawer);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          behavior.onKeyDown(event.nativeEvent, drawer);
        }}
        data-scope="drawer"
        data-part="content"
      >
        {/* 中で開く候補一覧と Toast を描く先。末尾に足すと、className の gap や space-y で
            余白が増えるので、先頭にレイアウトに影響しない入れ物を置く */}
        <div ref={layerRef} data-scope="drawer" data-part="layer" />
        {children}
      </dialog>
    </PortalContainerContext.Provider>
  );
}

function Title(props: ComponentProps<"h2">) {
  return (
    <h2
      id={useDrawer().titleId}
      {...props}
      data-scope="drawer"
      data-part="title"
    />
  );
}

function Description(props: ComponentProps<"div">) {
  return (
    <div
      id={useDrawer().descriptionId}
      {...props}
      data-scope="drawer"
      data-part="description"
    />
  );
}

/** 開閉の状態を読む */
function Context({
  children,
}: {
  children: (
    context: Pick<DrawerContextValue, "open" | "setOpen">,
  ) => ReactNode;
}) {
  const { open, setOpen } = useDrawer();
  return children({ open, setOpen });
}

export const Drawer = {
  Root,
  Trigger,
  Content,
  Title,
  Description,
  CloseTrigger,
  Context,
};

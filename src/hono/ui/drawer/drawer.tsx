import { createContext, useContext, useId, type Child } from "hono/jsx";
import { computed, effect, signal, type ReadonlySignal } from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  afterUpdate,
  useControllable,
  useElementRef,
  useOnce,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import { PortalContainerContext, useLayer } from "../portal";
import {
  createDialogBehavior,
  type ClosedBy,
  type DialogBehavior,
  type DialogConfig,
} from "../dialog/dialog-behavior";
import "./drawer.css";

// 素の <dialog> で作る。見た目は drawer.css、開閉やフォーカスの動きは Dialog と同じ dialog-behavior.ts。
// ここは、open の値を signal で持つことと、HTML を出すことだけをする
type Placement = "right" | "left" | "top" | "bottom";

type DrawerContextValue = Omit<DialogConfig, "role"> & {
  placement?: Placement;
  titleId: string;
  descriptionId: string;
  open: ReadonlySignal<boolean>;
  behavior: DialogBehavior;
  /** 開閉を頼んだ回数。利用側が断ったときも、<dialog> を open の値に戻すために数える */
  requests: ReadonlySignal<number>;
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
  /** 値でも signal でもよい。signal なら、開閉しても利用側は描き直されない */
  open?: MaybeSignal<boolean | undefined>;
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
  children?: Child;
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
  const behavior = useOnce(createDialogBehavior);
  const requests = signal(0);
  const [open, setOpen] = useControllable(openProp, defaultOpen, (next) => {
    requests.value++;
    onOpenChange?.({ open: next });
  });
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

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

function Trigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const drawer = useDrawer();
  const { id, open, modal, behavior } = drawer;
  const expanded = computed(() => (open.value ? "true" : "false"));
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={id}
      data-scope="drawer"
      data-part="trigger"
      // 非モーダルで開く command は無い
      {...(modal ? { command: "show-modal", commandfor: id } : {})}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        behavior.onTriggerClick(
          event,
          event.currentTarget as HTMLElement,
          drawer,
        );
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
      command="close"
      commandfor={drawer.id}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        drawer.behavior.onCloseTriggerClick(
          event,
          event.currentTarget as HTMLElement,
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
  const { id, placement, open, requests, behavior } = drawer;
  const contentRef = useElementRef(ref, behavior.attach);
  const { layer, layerRef } = useLayer();

  // 値が変わったときだけ動く。描き直すたびに呼ぶと、<form method="dialog"> で閉じてから
  // close イベントが届くまでの間に、また開いてしまう
  effect(() => {
    const isOpen = open.value;
    void requests.value;
    return afterUpdate(() => behavior.sync(isOpen, drawer));
  });

  return (
    <PortalContainerContext.Provider value={layer}>
      <dialog
        id={id}
        aria-labelledby={props["aria-label"] ? undefined : drawer.titleId}
        aria-describedby={drawer.descriptionId}
        closedby={drawer.closedby}
        data-placement={placement}
        {...props}
        ref={contentRef}
        onCommand={(event: Event) => behavior.onCommand(event, drawer)}
        onCancel={(event: Event) => {
          onCancel?.(event);
          behavior.onCancel(event, drawer);
        }}
        onClose={(event: Event) => {
          onClose?.(event);
          behavior.onClose(event, drawer);
        }}
        onKeyDown={(event: KeyboardEvent) => {
          onKeyDown?.(event);
          behavior.onKeyDown(event, drawer);
        }}
        data-scope="drawer"
        data-part="content"
      >
        {/* 中で開く候補一覧と Toast を描く先。末尾に足すと、class の gap や space-y で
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

/** 開閉の状態を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (
    context: Values<Pick<DrawerContextValue, "open" | "setOpen">>,
  ) => Child;
}) {
  const { open, setOpen } = useDrawer();
  return <>{children(useValues({ open, setOpen }))}</>;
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

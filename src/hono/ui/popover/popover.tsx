import { createContext, useContext, type Child } from "hono/jsx";
import { computed } from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  useValues,
  type ComponentProps,
  type Values,
} from "../hono-jsx";
import {
  usePopup,
  usePopupContent,
  type Popup,
  type PopupRootProps,
} from "../popup";
import { PortalContainerContext, useLayer } from "../portal";
import "./popover.css";

// 素の <dialog popover> で作る。dialog にするのは、開いたときに中の最初の操作できる要素へ、
// ブラウザがフォーカスを移すため（div では移さない）。置いた場所に描くが、最前面に出るので切り取られない
const PopoverContext = createContext<Popup | null>(null);

function usePopover() {
  const context = useContext(PopoverContext);
  if (!context) throw new Error("Popover の部品は Popover.Root の中に置く");
  return context;
}

function Root(props: PopupRootProps) {
  return (
    <PopoverContext.Provider value={usePopup(props)}>
      {props.children}
    </PopoverContext.Provider>
  );
}

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

function Trigger({
  asChild = false,
  onClick,
  onFocusOut,
  ...props
}: TriggerProps) {
  const popover = usePopover();
  const { id, open, behavior } = popover;
  const expanded = computed(() => (open.value ? "true" : "false"));
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      aria-controls={id}
      data-scope="popover"
      data-part="trigger"
      {...props}
      popovertarget={id}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        behavior.onTriggerClick(
          event,
          event.currentTarget as HTMLElement,
          open.peek(),
          popover,
        );
      }}
      // React の onBlur と違い、Hono の onBlur は中の要素の分が届かない
      onFocusOut={(event: FocusEvent) => {
        onFocusOut?.(event);
        behavior.onFocusOut(event, popover);
      }}
    />
  );
}

/** Trigger とは別の要素の近くに出すときの、位置の基準 */
function Anchor(props: ComponentProps<"div">) {
  return (
    <div
      {...props}
      data-popup-anchor={usePopover().id}
      data-scope="popover"
      data-part="anchor"
    />
  );
}

function CloseTrigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const popover = usePopover();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="popover"
      data-part="close-trigger"
      {...props}
      popovertarget={popover.id}
      popovertargetaction="hide"
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        popover.behavior.onCloseTriggerClick(
          event,
          event.currentTarget as HTMLElement,
          popover,
        );
      }}
    />
  );
}

function Content({
  ref,
  children,
  onToggle,
  onFocusOut,
  onKeyDown,
  ...props
}: Omit<ComponentProps<"dialog">, "id" | "popover">) {
  const popover = usePopover();
  const { id, placement, behavior } = popover;
  const contentRef = usePopupContent(popover, ref);
  const { layer, layerRef } = useLayer();
  return (
    <PortalContainerContext.Provider value={layer}>
      <dialog
        tabindex={-1}
        aria-labelledby={props["aria-label"] ? undefined : `${id}-title`}
        aria-describedby={`${id}-description`}
        data-placement={placement}
        {...props}
        id={id}
        popover="auto"
        ref={contentRef}
        onToggle={(event: Event) => {
          onToggle?.(event);
          behavior.onToggle(event, popover);
        }}
        onFocusOut={(event: FocusEvent) => {
          onFocusOut?.(event);
          behavior.onFocusOut(event, popover);
        }}
        onKeyDown={(event: KeyboardEvent) => {
          onKeyDown?.(event);
          behavior.onKeyDown(event, popover);
        }}
        data-scope="popover"
        data-part="content"
      >
        {/* 中で開く候補一覧を描く先。最前面に出た要素の外に描くと、後ろに隠れる（Dialog と同じ） */}
        <div ref={layerRef} data-scope="popover" data-part="layer" />
        {children}
      </dialog>
    </PortalContainerContext.Provider>
  );
}

/** 基準の要素を指す矢印。Content の直下に置く */
function Arrow(props: ComponentProps<"div">) {
  return <div {...props} data-scope="popover" data-part="arrow" />;
}

function Title(props: ComponentProps<"div">) {
  return (
    <div
      id={`${usePopover().id}-title`}
      {...props}
      data-scope="popover"
      data-part="title"
    />
  );
}

function Description(props: ComponentProps<"div">) {
  return (
    <div
      id={`${usePopover().id}-description`}
      {...props}
      data-scope="popover"
      data-part="description"
    />
  );
}

/** Trigger の中に置く。開くと 180 度回る */
function Indicator(props: ComponentProps<"div">) {
  return <div {...props} data-scope="popover" data-part="indicator" />;
}

/** 開閉の状態を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<Pick<Popup, "open" | "setOpen">>) => Child;
}) {
  const { open, setOpen } = usePopover();
  return <>{children(useValues({ open, setOpen }))}</>;
}

export const Popover = {
  Root,
  Trigger,
  Anchor,
  Content,
  Arrow,
  Title,
  Description,
  Indicator,
  CloseTrigger,
  Context,
};

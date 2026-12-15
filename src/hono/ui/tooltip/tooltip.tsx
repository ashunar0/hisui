import { createContext, useContext, type Child } from "hono/jsx";
import { computed } from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  useValues,
  type ComponentProps,
  type Values,
} from "../hono-jsx";
import {
  hoverTriggerEvents,
  useHoverPopup,
  usePopupContent,
  type HoverPopup,
  type HoverPopupRootProps,
} from "../popup";
import "./tooltip.css";

// 素の <span popover="manual"> で作る。文の中（<p> の中）の文字にも付けられるように、div ではなく span にする。
// 書いた場所に描くが、最前面に出るので切り取られない
const TooltipContext = createContext<HoverPopup | null>(null);

function useTooltip() {
  const context = useContext(TooltipContext);
  if (!context) throw new Error("Tooltip の部品は Tooltip.Root の中に置く");
  return context;
}

function Root({
  openDelay = 400,
  closeDelay = 100,
  children,
  ...props
}: HoverPopupRootProps) {
  const tooltip = useHoverPopup({ ...props, kind: "hint", openDelay, closeDelay });
  return (
    <TooltipContext.Provider value={tooltip}>
      {children}
    </TooltipContext.Provider>
  );
}

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

function Trigger({ asChild = false, ...props }: TriggerProps) {
  const { id, open, hover } = useTooltip();
  const given = props["aria-describedby"];
  const describedby = computed(
    () => [given, open.value && id].filter(Boolean).join(" ") || undefined,
  );
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="tooltip"
      data-part="trigger"
      {...props}
      {...hoverTriggerEvents(hover, props)}
      aria-describedby={describedby}
      data-popup-anchor={id}
    />
  );
}

function Content({
  ref,
  ...props
}: Omit<ComponentProps<"span">, "id" | "popover">) {
  const tooltip = useTooltip();
  const contentRef = usePopupContent(tooltip, ref);
  return (
    <span
      role="tooltip"
      data-placement={tooltip.placement}
      {...props}
      id={tooltip.id}
      popover="manual"
      ref={contentRef}
      data-scope="tooltip"
      data-part="content"
    />
  );
}

/** 基準の要素を指す矢印。Content の直下に置く */
function Arrow(props: ComponentProps<"span">) {
  return <span {...props} data-scope="tooltip" data-part="arrow" />;
}

/** 開閉の状態を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (context: Values<Pick<HoverPopup, "open" | "setOpen">>) => Child;
}) {
  const { open, setOpen } = useTooltip();
  return <>{children(useValues({ open, setOpen }))}</>;
}

export const Tooltip = { Root, Trigger, Content, Arrow, Context };

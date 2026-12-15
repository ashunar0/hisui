// Hono 5.0.3 の Popover。CSS と開閉の動きは React 版と同じファイルを使う
import { createContext, useContext, useId, type Child } from "hono/jsx";
import {
  computed,
  effect,
  signal,
  type ReadonlySignal,
} from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  createPopupBehavior,
  type PopupBehavior,
  type PopupConfig,
} from "@/components/ui/popup/popup-behavior";
import "@/components/ui/popup/popup.css";
import "@/components/ui/popover/popover.css";
import {
  read,
  setRef,
  type ElementRef,
  type MaybeSignal,
  type Props,
} from "../props";

type PopoverContextValue = PopupConfig & {
  isOpen: ReadonlySignal<boolean>;
  requests: ReadonlySignal<number>;
  placement?: string;
  behavior: PopupBehavior;
};

const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopover() {
  const context = useContext(PopoverContext);
  if (!context) throw new Error("Popover の部品は Popover.Root の中に置く");
  return context;
}

type RootProps = {
  id?: string;
  /** 値でも signal でもよい */
  open?: MaybeSignal<boolean | undefined>;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  positioning?: { placement?: string };
  children?: Child;
};

function Root(props: RootProps) {
  const generatedId = useId();
  const latest = computed(() => props);
  const openState = signal(props.defaultOpen ?? false);
  const isOpen = computed(() => read(latest.value.open) ?? openState.value);
  const requests = signal(0);
  const setOpen = (next: boolean) => {
    if (next === isOpen.peek()) return;
    openState.value = next;
    latest.peek().onOpenChange?.({ open: next });
    // 利用側が断ったときも、要素を open の値に戻す
    requests.value++;
  };
  return (
    <PopoverContext.Provider
      value={{
        id: props.id ?? generatedId,
        isOpen,
        requests,
        setOpen,
        placement: props.positioning?.placement,
        behavior: signal(createPopupBehavior()).peek(),
      }}
    >
      {props.children}
    </PopoverContext.Provider>
  );
}

type TriggerProps = Props<"button"> & { asChild?: boolean };

function Trigger({
  asChild = false,
  onClick,
  onFocusOut,
  ...props
}: TriggerProps) {
  const popover = usePopover();
  const { id, isOpen, behavior } = popover;
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      aria-haspopup="dialog"
      aria-expanded={computed(() => (isOpen.value ? "true" : "false"))}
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
          isOpen.peek(),
          popover,
        );
      }}
      // onBlur は親まで伝わらない
      onFocusOut={(event: FocusEvent) => {
        onFocusOut?.(event);
        behavior.onFocusOut(event, popover);
      }}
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

type ContentProps = Omit<Props<"dialog">, "ref" | "id" | "popover"> & {
  ref?: ElementRef<HTMLDialogElement>;
};

function Content({
  ref,
  children,
  onToggle,
  onFocusOut,
  onKeyDown,
  ...props
}: ContentProps) {
  const popover = usePopover();
  const { id, isOpen, requests, placement, behavior } = popover;
  const latestRef = computed(() => ref);
  // ref の関数と effect の書き方は dialog.tsx と同じ
  const attach = signal((element: HTMLDialogElement) => {
    const detach = behavior.attach(element, id);
    setRef(latestRef.peek(), element);
    return () => {
      detach();
      setRef(latestRef.peek(), null);
    };
  }).peek();
  effect(() => {
    const open = isOpen.value;
    void requests.value;
    let active = true;
    queueMicrotask(() => {
      if (active) behavior.sync(open, id);
    });
    return () => {
      active = false;
    };
  });
  return (
    <dialog
      tabindex={-1}
      aria-labelledby={props["aria-label"] ? undefined : `${id}-title`}
      aria-describedby={`${id}-description`}
      data-placement={placement}
      {...props}
      id={id}
      popover="auto"
      ref={attach}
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
      <div data-scope="popover" data-part="layer" />
      {children}
    </dialog>
  );
}

function Arrow(props: Props<"div">) {
  return <div {...props} data-scope="popover" data-part="arrow" />;
}

function Title(props: Props<"div">) {
  return (
    <div
      id={`${usePopover().id}-title`}
      {...props}
      data-scope="popover"
      data-part="title"
    />
  );
}

function Description(props: Props<"div">) {
  return (
    <div
      id={`${usePopover().id}-description`}
      {...props}
      data-scope="popover"
      data-part="description"
    />
  );
}

export const Popover = {
  Root,
  Trigger,
  CloseTrigger,
  Content,
  Arrow,
  Title,
  Description,
};

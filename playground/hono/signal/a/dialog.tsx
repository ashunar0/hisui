// A: Hono 5.0.3 のまま
import { createContext, useContext, useId, type Child } from "hono/jsx";
import {
  computed,
  effect,
  signal,
  type ReadonlySignal,
} from "hono/jsx/signal";
import { Slot } from "@/lib/slot";
import {
  createDialogBehavior,
  type ClosedBy,
  type DialogBehavior,
  type DialogConfig,
} from "@/components/ui/dialog/dialog-behavior";
import "@/components/ui/dialog/dialog.css";
import {
  read,
  setRef,
  type ElementRef,
  type MaybeSignal,
  type Props,
} from "../props";

type DialogContextValue = DialogConfig & {
  isOpen: ReadonlySignal<boolean>;
  behavior: DialogBehavior;
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error("Dialog の部品は Dialog.Root の中に置く");
  return context;
}

export type RootProps = {
  id?: string;
  /** 値でも signal でもよい。signal なら、開閉しても利用側は描き直されない */
  open?: MaybeSignal<boolean | undefined>;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  modal?: boolean;
  role?: "dialog" | "alertdialog";
  closedby?: ClosedBy;
  children?: Child;
};

function Root(props: RootProps) {
  const { modal = true, role } = props;
  const generatedId = useId();
  // 最新の props。computed は描き直しても同じものが返るので、古い描画で作った関数からも最新の値を読める
  const latest = computed(() => props);
  const openState = signal(props.defaultOpen ?? false);
  const isOpen = computed(() => read(latest.value.open) ?? openState.value);

  const setOpen = (next: boolean) => {
    if (next === isOpen.peek()) return;
    openState.value = next;
    latest.peek().onOpenChange?.({ open: next });
  };
  const behavior = signal(createDialogBehavior()).peek();

  return (
    <DialogContext.Provider
      value={{
        id: props.id ?? generatedId,
        modal,
        role,
        closedby:
          props.closedby ??
          (modal && role !== "alertdialog" ? "any" : "closerequest"),
        isOpen,
        setOpen,
        behavior,
      }}
    >
      {props.children}
    </DialogContext.Provider>
  );
}

// 真偽の値をそのまま渡すと、ブラウザ側では "" か属性なしになる
const ariaBoolean = (value: ReadonlySignal<boolean>) =>
  computed(() => (value.value ? "true" : "false"));

type TriggerProps = Props<"button"> & { asChild?: boolean };

function Trigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const dialog = useDialog();
  const { id, isOpen, modal, behavior } = dialog;
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      aria-haspopup="dialog"
      aria-expanded={ariaBoolean(isOpen)}
      aria-controls={id}
      data-scope="dialog"
      data-part="trigger"
      // 非モーダルで開く command は無い
      {...(modal ? { command: "show-modal", commandfor: id } : {})}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        behavior.onTriggerClick(
          event,
          event.currentTarget as HTMLElement,
          dialog,
        );
      }}
    />
  );
}

function CloseTrigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const dialog = useDialog();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="dialog"
      data-part="close-trigger"
      command="close"
      commandfor={dialog.id}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        dialog.behavior.onCloseTriggerClick(
          event,
          event.currentTarget as HTMLElement,
          dialog,
        );
      }}
    />
  );
}

type ContentProps = Omit<Props<"dialog">, "ref"> & {
  ref?: ElementRef<HTMLDialogElement>;
};

function Content({
  ref,
  children,
  onCancel,
  onClose,
  onKeyDown,
  ...props
}: ContentProps) {
  const dialog = useDialog();
  const { id, isOpen, role, closedby, behavior } = dialog;
  const latestRef = computed(() => ref);

  // 描き直しのたびに新しい関数を渡すと、そのたびに前の関数の後片付けが動き、開いている Dialog が閉じる。
  // signal に入れて、最初の関数を使い続ける
  const attach = signal((element: HTMLDialogElement) => {
    const detach = behavior.attach(element);
    setRef(latestRef.peek(), element);
    return () => {
      detach();
      setRef(latestRef.peek(), null);
    };
  }).peek();

  // effect は DOM の更新より先に動くことがあり、最初の描画では要素もまだ無い。描画は同期で終わるので、
  // microtask まで待てば必ず更新のあとになる。signal は、待つ前に読まないと追われない
  effect(() => {
    const open = isOpen.value;
    let active = true;
    queueMicrotask(() => {
      if (active) behavior.sync(open, dialog);
    });
    return () => {
      active = false;
    };
  });

  return (
    <dialog
      id={id}
      role={role}
      aria-labelledby={props["aria-label"] ? undefined : `${id}-title`}
      aria-describedby={`${id}-description`}
      closedby={closedby}
      {...props}
      ref={attach}
      onCommand={(event: Event) => behavior.onCommand(event, dialog)}
      onCancel={(event: Event) => {
        onCancel?.(event);
        behavior.onCancel(event, dialog);
      }}
      onClose={(event: Event) => {
        onClose?.(event);
        behavior.onClose(event, dialog);
      }}
      onKeyDown={(event: KeyboardEvent) => {
        onKeyDown?.(event);
        behavior.onKeyDown(event, dialog);
      }}
      data-scope="dialog"
      data-part="content"
    >
      <div data-scope="dialog" data-part="layer" />
      {children}
    </dialog>
  );
}

function Title(props: Props<"h2">) {
  return (
    <h2
      id={`${useDialog().id}-title`}
      {...props}
      data-scope="dialog"
      data-part="title"
    />
  );
}

function Description(props: Props<"div">) {
  return (
    <div
      id={`${useDialog().id}-description`}
      {...props}
      data-scope="dialog"
      data-part="description"
    />
  );
}

/** 開閉の状態を読む。open は signal */
function Context({
  children,
}: {
  children: (context: Pick<DialogContextValue, "isOpen" | "setOpen">) => Child;
}) {
  const { isOpen, setOpen } = useDialog();
  return <>{children({ isOpen, setOpen })}</>;
}

export const Dialog = {
  Root,
  Trigger,
  Content,
  Title,
  Description,
  CloseTrigger,
  Context,
};

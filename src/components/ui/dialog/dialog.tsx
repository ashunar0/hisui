"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Slot } from "@/lib/slot";
import { modalStack, PortalContainerContext } from "../portal";
import "./dialog.css";

// 素の <dialog> で作る。見た目は dialog.css。
// 開く・閉じるはブラウザの command / Esc / 外側のクリックで要求が来る。それを React の open に反映し、
// open の変化を showModal() / close() で <dialog> に反映する
type ClosedBy = "any" | "closerequest" | "none";

type DialogContextValue = {
  id: string;
  titleId: string;
  descriptionId: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  modal: boolean;
  role?: "dialog" | "alertdialog";
  closedby: ClosedBy;
  contentRef: RefObject<HTMLDialogElement | null>;
  /** 開いたボタン */
  openerRef: RefObject<HTMLElement | null>;
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error("Dialog の部品は Dialog.Root の中に置く");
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
  role?: "dialog" | "alertdialog";
  /**
   * 閉じる操作。any は Esc と外側のクリック、closerequest は Esc だけ、none はどちらでも閉じない。
   * 既定は any。非モーダルと alertdialog は closerequest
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
  role,
  closedby = modal && role !== "alertdialog" ? "any" : "closerequest",
  children,
}: RootProps) {
  const generatedId = useId();
  const contentId = id ?? generatedId;
  const contentRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement>(null);
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (next === open) return;
    setOpenState(next);
    onOpenChange?.({ open: next });
  };
  return (
    <DialogContext.Provider
      value={{
        id: contentId,
        titleId: `${contentId}-title`,
        descriptionId: `${contentId}-description`,
        open,
        setOpen,
        modal,
        role,
        closedby,
        contentRef,
        openerRef,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

// command / commandfor は、React の型にまだ無い
const invoker = (command: "show-modal" | "close", id: string): object => ({
  command,
  commandfor: id,
});

// ブラウザが command を実行するボタンか。実行しないもの（未対応のブラウザ、フォームの送信ボタン、
// button 以外の要素）は、onClick で同じことをしないと、押しても開閉しない
function runsCommand(element: HTMLElement) {
  return (
    element instanceof HTMLButtonElement &&
    "commandForElement" in element &&
    element.commandForElement !== null &&
    !(element.type === "submit" && element.form)
  );
}

type TriggerProps = ComponentProps<"button"> & { asChild?: boolean };

function Trigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const { id, open, setOpen, modal, openerRef } = useDialog();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={id}
      data-scope="dialog"
      data-part="trigger"
      // 非モーダルで開く command は無い
      {...(modal ? invoker("show-modal", id) : {})}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        openerRef.current = event.currentTarget;
        if (!runsCommand(event.currentTarget)) setOpen(true);
      }}
    />
  );
}

function CloseTrigger({ asChild = false, onClick, ...props }: TriggerProps) {
  const { id, setOpen } = useDialog();
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" })}
      data-scope="dialog"
      data-part="close-trigger"
      {...invoker("close", id)}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || runsCommand(event.currentTarget)) return;
        setOpen(false);
      }}
    />
  );
}

// Zag の Combobox と TagsInput は、閉じるものが無くても Esc を止める。
// 補わないと、これらにフォーカスがある間、Esc で Dialog を閉じられない
const STOPS_ESCAPE =
  '[data-scope="combobox"][data-part="input"], [data-scope="tags-input"][data-part="input"]';

function Content({
  ref,
  children,
  onCancel,
  onClose,
  onKeyDown,
  ...props
}: ComponentProps<"dialog">) {
  const dialog = useDialog();
  const { id, open, setOpen, modal, role, closedby, contentRef, openerRef } =
    dialog;
  const layerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = contentRef.current;
    const layer = layerRef.current;
    if (!element || !layer || open === element.open) return;
    if (!open) {
      modalStack.remove(layer);
      element.close();
      // ブラウザは開く前にフォーカスのあった要素へ戻すが、Safari はクリックしたボタンに
      // フォーカスを置かない。補わないと、閉じたあとキーボードの操作がページの先頭に戻ってしまう
      const focused = document.activeElement;
      if (focused === document.body || element.contains(focused))
        openerRef.current?.focus();
      openerRef.current = null;
      return;
    }
    if (!modal) {
      element.show();
      return;
    }
    // 背面のスクロールを止めるとスクロールバーが消える。その幅を CSS に渡さないと、
    // スクロールバーが場所を取る環境（Windows など）で、開くたびにページが横にずれる
    if (!modalStack.top()) {
      const root = document.documentElement;
      root.style.setProperty(
        "--hs-dialog-scrollbar-width",
        `${window.innerWidth - root.clientWidth}px`,
      );
    }
    element.showModal();
    modalStack.add(layer);
    // 確認の Dialog は、閉じるボタンに最初のフォーカスを置く。ブラウザに任せると先頭のボタンに置かれ、
    // それが「削除」だと、Enter を押しただけで実行される
    if (role === "alertdialog") {
      element
        .querySelector<HTMLElement>(`[commandfor="${id}"][command="close"]`)
        ?.focus();
    }
  }, [open, modal, role, id, contentRef, openerRef]);

  // 開いたまま外されたとき。DOM から消える前に閉じないと、フォーカスが元の場所に戻らず、
  // この中に移してある Toast も一緒に消える
  useLayoutEffect(() => {
    const element = contentRef.current;
    const layer = layerRef.current;
    return () => {
      if (layer) modalStack.remove(layer);
      if (element?.open) element.close();
    };
  }, [contentRef]);

  // 候補一覧が開いているかは、Zag が document で Esc を受けて閉じる前に見ておく
  const listWasOpen = useRef(false);
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      listWasOpen.current =
        event.target instanceof Element &&
        event.target.matches('[aria-expanded="true"]');
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open]);

  // React は command イベントを扱わないので、直接受ける。受けないと、ブラウザが直接開閉して
  // open の値とずれ、open を渡して制御している側が閉じるのを止められない
  useEffect(() => {
    const element = contentRef.current;
    const onCommand = (event: Event) => {
      if (event.target !== element || !("command" in event)) return;
      if (event.command === "show-modal") setOpen(true);
      else if (event.command === "close" || event.command === "request-close")
        setOpen(false);
      else return;
      event.preventDefault();
    };
    element?.addEventListener("command", onCommand);
    return () => element?.removeEventListener("command", onCommand);
  });

  return (
    <PortalContainerContext.Provider value={layerRef}>
      <dialog
        id={id}
        role={role}
        aria-labelledby={props["aria-label"] ? undefined : dialog.titleId}
        aria-describedby={dialog.descriptionId}
        closedby={closedby}
        {...props}
        ref={(node) => {
          contentRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        // Esc と外側のクリック。ブラウザに閉じさせず、open の変化として閉じる。
        // 中の input type="file" などの cancel も届くので、自分のものだけ見る
        onCancel={(event) => {
          onCancel?.(event);
          if (event.target !== event.currentTarget) return;
          const vetoed = event.defaultPrevented;
          event.preventDefault();
          if (!vetoed && closedby !== "none") setOpen(false);
        }}
        // <form method="dialog"> などで、ブラウザが直接閉じたとき
        onClose={(event) => {
          onClose?.(event);
          if (event.target !== event.currentTarget || event.currentTarget.open)
            return;
          if (layerRef.current) modalStack.remove(layerRef.current);
          setOpen(false);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "Escape" || closedby === "none") return;
          if (event.nativeEvent.isComposing || !(event.target instanceof Element))
            return;
          // 中の Dialog の Esc も届くので、自分のものだけ見る
          if (event.target.closest("dialog") !== event.currentTarget) return;
          const stopped =
            event.defaultPrevented &&
            event.target.matches(STOPS_ESCAPE) &&
            !listWasOpen.current;
          // Safari 27.2 以前は closedby が無く、非モーダルを Esc で閉じられない
          const unsupported =
            !event.defaultPrevented &&
            !modal &&
            !("closedBy" in HTMLDialogElement.prototype);
          if (stopped || unsupported) setOpen(false);
        }}
        data-scope="dialog"
        data-part="content"
      >
        {/* 中で開く候補一覧と Toast を描く先。末尾に足すと、className の gap や space-y で
            余白が増えるので、先頭にレイアウトに影響しない入れ物を置く */}
        <div ref={layerRef} data-scope="dialog" data-part="layer" />
        {children}
      </dialog>
    </PortalContainerContext.Provider>
  );
}

function Title(props: ComponentProps<"h2">) {
  return (
    <h2
      id={useDialog().titleId}
      {...props}
      data-scope="dialog"
      data-part="title"
    />
  );
}

function Description(props: ComponentProps<"div">) {
  return (
    <div
      id={useDialog().descriptionId}
      {...props}
      data-scope="dialog"
      data-part="description"
    />
  );
}

/** 開閉の状態を読む */
function Context({
  children,
}: {
  children: (
    context: Pick<DialogContextValue, "open" | "setOpen">,
  ) => ReactNode;
}) {
  const { open, setOpen } = useDialog();
  return children({ open, setOpen });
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

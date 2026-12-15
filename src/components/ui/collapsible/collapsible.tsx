"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";
import "./collapsible.css";

// 素の <details> で作る。見た目は collapsible.css。
// React が動いている間は open を状態として持ち、<details> をそれに合わせる。JS が無ければブラウザが開閉する

/**
 * <details> の開閉を open に合わせ、onToggle に渡す関数を返す。Accordion と共用。
 * ページ内検索などでブラウザが直接開いたときは onOpenChange で知らせ、受け入れられなければ元に戻す
 */
export function useDetails(
  ref: RefObject<HTMLDetailsElement | null>,
  open: boolean,
  onOpenChange: (open: boolean) => void,
) {
  const [, sync] = useReducer((count: number) => count + 1, 0);
  useLayoutEffect(() => {
    if (ref.current && ref.current.open !== open) ref.current.open = open;
  });
  return () => {
    const next = ref.current?.open;
    if (next === undefined || next === open) return;
    onOpenChange(next);
    sync();
  };
}

type CollapsibleContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
};

const CollapsibleContext = createContext<CollapsibleContextValue | null>(null);

function useCollapsible() {
  const context = useContext(CollapsibleContext);
  if (!context)
    throw new Error("Collapsible の部品は Collapsible.Root の中に置く");
  return context;
}

type RootProps = Omit<ComponentProps<"details">, "open" | "ref"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: boolean }) => void;
  disabled?: boolean;
};

function Root({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  onToggle,
  ...props
}: RootProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (disabled || next === open) return;
    setOpenState(next);
    onOpenChange?.({ open: next });
  };
  const ref = useRef<HTMLDetailsElement>(null);
  const syncOpen = useDetails(ref, open, setOpen);
  return (
    <CollapsibleContext.Provider value={{ open, setOpen, disabled }}>
      <details
        {...props}
        ref={ref}
        open={open}
        onToggle={(event) => {
          onToggle?.(event);
          syncOpen();
        }}
        data-scope="collapsible"
        data-part="root"
      />
    </CollapsibleContext.Provider>
  );
}

// <summary> に disabled は無いので、Tab で止まらないようにし、クリックは CSS の pointer-events で止める
function Trigger({ onClick, ...props }: ComponentProps<"summary">) {
  const { open, setOpen, disabled } = useCollapsible();
  return (
    <summary
      aria-disabled={disabled ? "true" : undefined}
      tabIndex={disabled ? -1 : undefined}
      {...props}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // ブラウザに開閉させず、open の変化として開閉する
        event.preventDefault();
        setOpen(!open);
      }}
      data-scope="collapsible"
      data-part="trigger"
    />
  );
}

// 中身が無ければ CSS が矢印を描く。開くと 180 度回る
function Indicator(props: ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      {...props}
      data-scope="collapsible"
      data-part="indicator"
    />
  );
}

// Trigger の前にも置ける（CSS が書いた順に並べる）
function Content(props: ComponentProps<"div">) {
  return <div {...props} data-scope="collapsible" data-part="content" />;
}

/** 開閉の状態を読む */
function Context({
  children,
}: {
  children: (
    context: Pick<CollapsibleContextValue, "open" | "setOpen">,
  ) => ReactNode;
}) {
  const { open, setOpen } = useCollapsible();
  return children({ open, setOpen });
}

export const Collapsible = {
  Root,
  Trigger,
  Indicator,
  Content,
  Context,
};

import { createContext, useContext, type Child } from "hono/jsx";
import { type ReadonlySignal } from "hono/jsx/signal";
import {
  useControllable,
  useValues,
  type ComponentProps,
  type MaybeSignal,
  type Values,
} from "../hono-jsx";
import "./collapsible.css";

// 素の <details> で作る。見た目は collapsible.css。
// open の signal を <details> の属性にそのまま渡す。JS が無ければブラウザが開閉する

/**
 * <details> の onToggle に渡す関数を作る。Accordion と共用。
 * ページ内検索などでブラウザが直接開いたときは onOpenChange で知らせ、受け入れられなければ元に戻す
 */
export const syncDetails =
  (open: ReadonlySignal<boolean>, onOpenChange: (open: boolean) => void) =>
  (event: Event) => {
    const details = event.currentTarget as HTMLDetailsElement;
    if (details.open === open.peek()) return;
    onOpenChange(details.open);
    // 断られると signal が変わらず、属性も更新されない。利用側の描き直しを待ってから合わせる
    queueMicrotask(() => {
      if (details.open !== open.peek()) details.open = open.peek();
    });
  };

type CollapsibleContextValue = {
  open: ReadonlySignal<boolean>;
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
  /** 値でも signal でもよい */
  open?: MaybeSignal<boolean | undefined>;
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
  const [open, change] = useControllable(openProp, defaultOpen, (next) =>
    onOpenChange?.({ open: next }),
  );
  const setOpen = (next: boolean) => {
    if (!disabled) change(next);
  };
  return (
    <CollapsibleContext.Provider value={{ open, setOpen, disabled }}>
      <details
        {...props}
        open={open}
        onToggle={(event: Event) => {
          onToggle?.(event);
          syncDetails(open, setOpen)(event);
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
      tabindex={disabled ? -1 : undefined}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        // ブラウザに開閉させず、open の変化として開閉する
        event.preventDefault();
        setOpen(!open.peek());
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

/** 開閉の状態を読む。読んだ値が変わると、この中だけが描き直される */
function Context({
  children,
}: {
  children: (
    context: Values<Pick<CollapsibleContextValue, "open" | "setOpen">>,
  ) => Child;
}) {
  const { open, setOpen } = useCollapsible();
  return <>{children(useValues({ open, setOpen }))}</>;
}

export const Collapsible = {
  Root,
  Trigger,
  Indicator,
  Content,
  Context,
};

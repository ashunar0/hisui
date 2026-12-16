import { createContext, useContext, type Child } from "hono/jsx";
import { computed, effect, signal, type ReadonlySignal } from "hono/jsx/signal";
import { IconButton } from "@/components/ui/icon-button";
import { Slot } from "@/lib/slot";
import {
  useValues,
  type ComponentProps,
} from "../hono-jsx";
import "./sidebar.css";

// 見た目は sidebar.css。ここは、開閉の状態を持つことと、HTML を出すことだけをする
const SIDEBAR_MEDIA_QUERY = "(min-width: 1024px)";

// 「explicit に user が toggle した state」 と 「viewport で決まる default」 を分離。
// SSR では explicit=null → CSS の @media で default 表示が決まり、
// JS / viewport を読む必要が無いので hydration mismatch / flash どちらも起きない。
// user が toggle した瞬間 explicit が boolean になり CSS responsive を上書きする。
type SidebarContextValue = {
  open: ReadonlySignal<boolean>;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** explicit override が無い (auto) かどうか。 Root が data-state を出すかの分岐用 */
  isAuto: ReadonlySignal<boolean>;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

function useSidebarContext() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within Sidebar.Provider");
  }
  return ctx;
}

/** 開閉の状態と操作。open を読んだ部品は、開閉すると描き直される */
export function useSidebar() {
  return useValues(useSidebarContext());
}

type ProviderProps = {
  children: Child;
};

function Provider({ children }: ProviderProps) {
  const explicit = signal<boolean | null>(null);
  // サーバーでは desktop とする。見た目は CSS が画面の幅で決めるので、違っていても困らない
  const isDesktop = signal(true);
  effect(() => {
    const media = window.matchMedia(SIDEBAR_MEDIA_QUERY);
    const sync = () => (isDesktop.value = media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  });
  const open = computed(() => explicit.value ?? isDesktop.value);
  const isAuto = computed(() => explicit.value === null);
  const setOpen = (next: boolean) => {
    explicit.value = next;
  };
  return (
    <SidebarContext.Provider
      value={{ open, setOpen, toggle: () => setOpen(!open.peek()), isAuto }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

/** 開閉を一度も操作していない間は data-state を付けず、開くかどうかを CSS が画面の幅で決める */
function Root(props: ComponentProps<"aside">) {
  const { open, isAuto } = useSidebarContext();
  const state = computed(() =>
    isAuto.value ? undefined : open.value ? "open" : "closed",
  );
  return (
    <aside
      {...props}
      data-state={state}
      data-scope="sidebar"
      data-part="root"
    />
  );
}

/** 中身が無ければ、CSS がアイコンを描く */
function Trigger({ onClick, children, ...props }: ComponentProps<"button">) {
  const { open, toggle } = useSidebarContext();
  return (
    <IconButton
      aria-label={open.value ? "Close sidebar" : "Open sidebar"}
      {...props}
      onClick={(event: MouseEvent) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggle();
      }}
    >
      {children ?? <span data-scope="sidebar" data-part="trigger-icon" />}
    </IconButton>
  );
}

function Header(props: ComponentProps<"header">) {
  return <header {...props} data-scope="sidebar" data-part="header" />;
}

function Content(props: ComponentProps<"nav">) {
  return <nav {...props} data-scope="sidebar" data-part="content" />;
}

function Footer(props: ComponentProps<"footer">) {
  return <footer {...props} data-scope="sidebar" data-part="footer" />;
}

type GroupProps = ComponentProps<"div"> & {
  label?: Child;
};

function Group({ label, children, ...props }: GroupProps) {
  return (
    <div {...props} data-scope="sidebar" data-part="group">
      {label && (
        <h2 data-scope="sidebar" data-part="group-label">
          {label}
        </h2>
      )}
      {children}
    </div>
  );
}

type MenuButtonProps = ComponentProps<"a"> & {
  /** 今のページ。aria-current="page" を付ける */
  active?: boolean;
  asChild?: boolean;
};

function MenuButton({
  active = false,
  asChild = false,
  ...props
}: MenuButtonProps) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      aria-current={active ? "page" : undefined}
      {...props}
      data-scope="sidebar"
      data-part="menu-button"
    />
  );
}

function MenuItem(props: ComponentProps<"div">) {
  return <div {...props} data-scope="sidebar" data-part="menu-item" />;
}

type MenuActionProps = ComponentProps<"button"> & {
  asChild?: boolean;
};

/** 行の右端のボタン。行にマウスを乗せるかフォーカスが入ったときと、開いている間だけ見える */
function MenuAction({ asChild = false, ...props }: MenuActionProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...(asChild ? {} : { type: "button" as const })}
      {...props}
      data-scope="sidebar"
      data-part="menu-action"
    />
  );
}

export const Sidebar = {
  Provider,
  Root,
  Trigger,
  Header,
  Content,
  Footer,
  Group,
  MenuItem,
  MenuButton,
  MenuAction,
};

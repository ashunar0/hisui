"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Slot } from "@/lib/slot";
import "./sidebar.css";

// 見た目は sidebar.css。ここは、開閉の状態を持つことと、HTML を出すことだけをする
const SIDEBAR_MEDIA_QUERY = "(min-width: 1024px)";

// 「explicit に user が toggle した state」 と 「viewport で決まる default」 を分離。
// SSR では explicit=null → CSS の @media で default 表示が決まり、
// JS / viewport を読む必要が無いので hydration mismatch / flash どちらも起きない。
// user が toggle した瞬間 explicit が boolean になり CSS responsive を上書きする。
type SidebarContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  /** explicit override が無い (auto) かどうか。 Root が data-state を出すかの分岐用 */
  isAuto: boolean;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within Sidebar.Provider");
  }
  return ctx;
}

type ProviderProps = {
  children: ReactNode;
};

function subscribeMedia(callback: () => void) {
  const mq = window.matchMedia(SIDEBAR_MEDIA_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getMediaSnapshot() {
  return window.matchMedia(SIDEBAR_MEDIA_QUERY).matches;
}

function Provider({ children }: ProviderProps) {
  const [explicit, setExplicit] = useState<boolean | null>(null);
  // viewport は useSyncExternalStore で外部購読。 server snapshot は true (desktop)。
  // visual は CSS responsive で決まるので server/client 差は無害。
  const isDesktop = useSyncExternalStore(
    subscribeMedia,
    getMediaSnapshot,
    () => true,
  );
  const open = explicit ?? isDesktop;
  const setOpen = (next: boolean) => setExplicit(next);
  const toggle = () => setExplicit(!open);
  return (
    <SidebarContext.Provider
      value={{ open, setOpen, toggle, isAuto: explicit === null }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

/** 開閉を一度も操作していない間は data-state を付けず、開くかどうかを CSS が画面の幅で決める */
function Root(props: ComponentProps<"aside">) {
  const { open, isAuto } = useSidebar();
  return (
    <aside
      {...props}
      data-state={isAuto ? undefined : open ? "open" : "closed"}
      data-scope="sidebar"
      data-part="root"
    />
  );
}

/** 中身が無ければ、CSS がアイコンを描く */
function Trigger({ onClick, children, ...props }: ComponentProps<"button">) {
  const { open, toggle } = useSidebar();
  return (
    <IconButton
      aria-label={open ? "Close sidebar" : "Open sidebar"}
      {...props}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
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
  label?: ReactNode;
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

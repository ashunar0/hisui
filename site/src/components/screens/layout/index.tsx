import type { Child } from "hono/jsx";
import { siteName } from "../../../lib/library";
import { AppShell, Icon, IconButton } from "../../../lib/library/ui";
import { linkTo, theme, toggleTheme } from "../../../lib/theme";
import { List, Moon, Sun, X } from "../../shared/icons";
import "./layout.css";
import { Menu } from "./menu";

function SiteTitle() {
  return (
    <a class="site-title" href={linkTo("/")}>
      {siteName}
    </a>
  );
}

function ThemeButton() {
  const isDark = theme.value === "dark";
  return (
    <IconButton
      size="sm"
      label={isDark ? "ライトモードに切り替え" : "ダークモードに切り替え"}
      onClick={toggleTheme}
    >
      <Icon>{isDark ? <Sun /> : <Moon />}</Icon>
    </IconButton>
  );
}

/** すべての画面に共通の枠。全幅のヘッダーの下に、目次と本文を並べる。狭い画面では、目次が左から開く */
export function Layout({ path, children }: { path: string; children: Child }) {
  return (
    // AppShell のヘッダーは欄ごとに置くものなので、行を 1 つ足して、全幅のヘッダーを置く
    <AppShell.Root sidebarDrawer class="grid-rows-[auto_minmax(0,1fr)]">
      <AppShell.Header class="col-span-full bg-surface">
        <AppShell.SidebarTrigger asChild>
          <IconButton size="sm" label="目次を開く">
            <Icon>
              <List />
            </Icon>
          </IconButton>
        </AppShell.SidebarTrigger>
        <SiteTitle />
        <ThemeButton />
      </AppShell.Header>
      <AppShell.Sidebar class="site-sidebar" aria-label="目次">
        {/* 目次を閉じるボタンの行。目次が左から開く幅（48rem 未満）だけに表示する */}
        <AppShell.Header class="md:hidden">
          <SiteTitle />
          <AppShell.SidebarCloseTrigger asChild>
            <IconButton size="sm" label="目次を閉じる">
              <Icon>
                <X />
              </Icon>
            </IconButton>
          </AppShell.SidebarCloseTrigger>
        </AppShell.Header>
        <AppShell.Body>
          <Menu path={path} />
        </AppShell.Body>
      </AppShell.Sidebar>
      <AppShell.Main>
        <AppShell.Body>
          <div class="site-page">{children}</div>
        </AppShell.Body>
      </AppShell.Main>
    </AppShell.Root>
  );
}

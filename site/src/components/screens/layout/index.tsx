import type { Child } from "hono/jsx";
import { signal } from "hono/jsx/signal";
import { siteName } from "../../../lib/library";
import { AppShell, Icon, IconButton } from "../../../lib/library/ui";
import { linkTo, theme, toggleTheme } from "../../../lib/theme";
import { Moon, Sun } from "../../shared/icons";
import { MenuDialog } from "../../shared/menuDialog";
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

const isMenuOpen = signal(false);

/** すべての画面に共通の枠 */
export function Layout({ path, children }: { path: string; children: Child }) {
  return (
    <AppShell.Root>
      <AppShell.Sidebar class="site-sidebar wide-only">
        <AppShell.Header>
          <SiteTitle />
          <ThemeButton />
        </AppShell.Header>
        <AppShell.Body>
          <Menu path={path} />
        </AppShell.Body>
      </AppShell.Sidebar>
      <AppShell.Main>
        <AppShell.Header class="narrow-only">
          <MenuDialog title={siteName} open={isMenuOpen}>
            <Menu path={path} onMove={() => (isMenuOpen.value = false)} />
          </MenuDialog>
          <SiteTitle />
          <ThemeButton />
        </AppShell.Header>
        <AppShell.Body>
          <div class="site-page">{children}</div>
        </AppShell.Body>
      </AppShell.Main>
    </AppShell.Root>
  );
}

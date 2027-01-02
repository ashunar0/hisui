import { signal } from "hono/jsx/signal";
import { AppShell, Button, Icon, IconButton, Input } from "../../../../lib/library/ui";
import { List, X } from "../../../shared/icons";
import { SidebarSample } from "./sidebar";

const isPanelOpen = signal(false);

/** 画面全体に使うコンポーネントなので、高さを決めて、枠の中に表示する */
export function AppShellSample() {
  return (
    <div class="app-shell-frame">
      <AppShell.Root sidebarDrawer style={{ height: "24rem" }}>
        <AppShell.Sidebar>
          <AppShell.Header>
            <strong>サンプル商事</strong>
          </AppShell.Header>
          <AppShell.Body>
            <SidebarSample label="AppShell のメニュー" />
          </AppShell.Body>
        </AppShell.Sidebar>
        {/* ページの <main> の中に置くので、main として読み上げないようにする */}
        <AppShell.Main role="group" aria-label="本文">
          <AppShell.Header>
            <AppShell.SidebarTrigger asChild>
              <IconButton size="sm" label="メニューを開く">
                <Icon>
                  <List />
                </Icon>
              </IconButton>
            </AppShell.SidebarTrigger>
            <strong style={{ flex: 1 }}>請求書</strong>
            <Button
              size="sm"
              variant="outline"
              aria-expanded={isPanelOpen.value ? "true" : "false"}
              onClick={() => (isPanelOpen.value = !isPanelOpen.value)}
            >
              コメント
            </Button>
          </AppShell.Header>
          <AppShell.Body tabindex={0} role="region" aria-label="請求書の一覧">
            {Array.from({ length: 12 }, (_, index) => (
              <p key={index} class="app-shell-row">
                INV-{String(128 - index).padStart(4, "0")}
              </p>
            ))}
          </AppShell.Body>
          <div class="app-shell-row">
            <Input aria-label="請求書を検索" placeholder="請求書を検索" />
          </div>
        </AppShell.Main>
        {isPanelOpen.value && (
          <AppShell.Panel aria-label="コメント">
            <AppShell.Header>
              <strong style={{ flex: 1 }}>コメント</strong>
              <IconButton
                size="sm"
                label="コメントを閉じる"
                onClick={() => (isPanelOpen.value = false)}
              >
                <Icon>
                  <X />
                </Icon>
              </IconButton>
            </AppShell.Header>
            <AppShell.Body>
              <p class="app-shell-row">コメントはありません。</p>
            </AppShell.Body>
          </AppShell.Panel>
        )}
      </AppShell.Root>
    </div>
  );
}

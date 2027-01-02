import { AppShell, Icon, IconButton, Sidebar } from "@hisui-ui/react";
import { List } from "lucide-react";

const pages = ["ホーム", "請求書", "取引先"];

export default function Basic() {
  return (
    // 画面全体に使う場合、height は指定しない
    <AppShell.Root sidebarDrawer style={{ height: "18rem" }}>
      <AppShell.Sidebar>
        <AppShell.Header>サンプル商事</AppShell.Header>
        <AppShell.Body>
          <Sidebar.Content aria-label="経理">
            <Sidebar.Group>
              {pages.map((page) => (
                <Sidebar.MenuItem key={page}>
                  <Sidebar.MenuButton href={`#${page}`} current={page === "請求書"}>
                    <Sidebar.MenuLabel>{page}</Sidebar.MenuLabel>
                  </Sidebar.MenuButton>
                </Sidebar.MenuItem>
              ))}
            </Sidebar.Group>
          </Sidebar.Content>
        </AppShell.Body>
      </AppShell.Sidebar>
      <AppShell.Main>
        <AppShell.Header>
          <AppShell.SidebarTrigger asChild>
            <IconButton label="メニューを開く">
              <Icon>
                <List />
              </Icon>
            </IconButton>
          </AppShell.SidebarTrigger>
          請求書
        </AppShell.Header>
        <AppShell.Body style={{ padding: "1rem" }}>12 月分の請求書は 24 件です。</AppShell.Body>
      </AppShell.Main>
    </AppShell.Root>
  );
}

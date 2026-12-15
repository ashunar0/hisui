// Sidebar
import type { ReactNode } from "react";
import { Menu } from "@/components/ui/menu";
import { Sidebar } from "@/components/ui/sidebar";

const menu = (
  <Menu.Root>
    <Menu.Trigger asChild>
      <Sidebar.MenuAction aria-label="その他">…</Sidebar.MenuAction>
    </Menu.Trigger>
    <Menu.Content>
      <Menu.Item value="x">項目</Menu.Item>
    </Menu.Content>
  </Menu.Root>
);

const page = (action: ReactNode) => (
    <Sidebar.Provider>
      <div style={{ display: "flex", height: 400, overflow: "hidden" }}>
        <Sidebar.Root>
          <Sidebar.Header>見出し</Sidebar.Header>
          <Sidebar.Content>
            <Sidebar.Group label="分類">
              <Sidebar.MenuItem>
                <Sidebar.MenuButton active href="#a">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 12h18" />
                  </svg>
                  今のページ
                </Sidebar.MenuButton>
              </Sidebar.MenuItem>
              <Sidebar.MenuItem>
                <Sidebar.MenuButton asChild>
                  <a href="#b">リンク</a>
                </Sidebar.MenuButton>
                {action}
              </Sidebar.MenuItem>
            </Sidebar.Group>
          </Sidebar.Content>
          <Sidebar.Footer>下</Sidebar.Footer>
        </Sidebar.Root>
        <div style={{ flex: 1 }}>
          <Sidebar.Trigger />
        </div>
      </div>
    </Sidebar.Provider>
);

const cases: Record<string, ReactNode> = {
  basic: page(menu),
  plain: page(<Sidebar.MenuAction aria-label="その他">…</Sidebar.MenuAction>),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

import { signal } from "hono/jsx/signal";
import { Badge, Icon, Sidebar } from "../../../../lib/library/ui";
import { File, House, Search } from "../../../shared/icons";

const items = [
  { name: "ホーム", Mark: House },
  { name: "検索", Mark: Search },
  { name: "請求書", Mark: File, unread: 3 },
];
const current = signal("ホーム");

/** AppShell の見本でも使う */
export function SidebarSample({ label = "メニューの見本" }: { label?: string }) {
  return (
    <Sidebar.Content aria-label={label}>
      <Sidebar.Group label="経理">
        {items.map(({ name, Mark, unread }) => (
          <Sidebar.MenuItem key={name}>
            <Sidebar.MenuButton
              href="#sidebar"
              current={current.value === name}
              unread={!!unread}
              onClick={(event) => {
                event.preventDefault();
                current.value = name;
              }}
            >
              <Icon>
                <Mark />
              </Icon>
              <Sidebar.MenuLabel>{name}</Sidebar.MenuLabel>
              {unread && (
                <Badge tone="danger" size="sm">
                  {unread}
                </Badge>
              )}
            </Sidebar.MenuButton>
          </Sidebar.MenuItem>
        ))}
      </Sidebar.Group>
    </Sidebar.Content>
  );
}

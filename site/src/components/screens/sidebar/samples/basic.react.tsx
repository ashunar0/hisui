import { Badge, Icon, Sidebar } from "@hisui-ui/react";
import { File, House, Mail } from "lucide-react";

export default function Basic() {
  return (
    <Sidebar.Content aria-label="経理のメニュー">
      <Sidebar.Group label="経理">
        <Sidebar.MenuItem>
          <Sidebar.MenuButton href="#home" current>
            <Icon>
              <House />
            </Icon>
            <Sidebar.MenuLabel>ホーム</Sidebar.MenuLabel>
          </Sidebar.MenuButton>
        </Sidebar.MenuItem>
        <Sidebar.MenuItem>
          <Sidebar.MenuButton href="#invoices">
            <Icon>
              <File />
            </Icon>
            <Sidebar.MenuLabel>請求書</Sidebar.MenuLabel>
          </Sidebar.MenuButton>
        </Sidebar.MenuItem>
        <Sidebar.MenuItem>
          <Sidebar.MenuButton href="#messages" unread>
            <Icon>
              <Mail />
            </Icon>
            <Sidebar.MenuLabel>連絡</Sidebar.MenuLabel>
            <Badge tone="danger" size="sm">
              3
            </Badge>
          </Sidebar.MenuButton>
        </Sidebar.MenuItem>
      </Sidebar.Group>
    </Sidebar.Content>
  );
}

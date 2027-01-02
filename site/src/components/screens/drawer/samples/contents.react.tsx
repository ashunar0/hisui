import { Button, Drawer, Sidebar } from "@hisui-ui/react";

const pages = [
  { title: "請求書の作成", href: "#create" },
  { title: "請求書の送付", href: "#send" },
  { title: "入金の確認", href: "#payment" },
];

export default function Contents() {
  return (
    <Drawer.Root placement="left">
      <Drawer.Trigger asChild>
        <Button variant="outline">目次</Button>
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.CloseButton />
        <Drawer.Title>目次</Drawer.Title>
        <Drawer.Body>
          <Sidebar.Content aria-label="使い方の目次">
            <Sidebar.Group>
              {pages.map(({ title, href }, index) => (
                <Sidebar.MenuItem key={href}>
                  <Drawer.CloseTrigger asChild>
                    <Sidebar.MenuButton href={href} current={index === 0}>
                      <Sidebar.MenuLabel>{title}</Sidebar.MenuLabel>
                    </Sidebar.MenuButton>
                  </Drawer.CloseTrigger>
                </Sidebar.MenuItem>
              ))}
            </Sidebar.Group>
          </Sidebar.Content>
        </Drawer.Body>
      </Drawer.Content>
    </Drawer.Root>
  );
}

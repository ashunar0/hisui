import { Button, Kbd, Menu } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant="outline">請求書の操作</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="edit">編集</Menu.Item>
        <Menu.Item value="copy">
          複製 <Kbd>⌘</Kbd> <Kbd>D</Kbd>
        </Menu.Item>
        <Menu.Item value="send" disabled>
          送付
        </Menu.Item>
        <Menu.Separator />
        <Menu.Item value="delete" tone="danger">
          削除
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  );
}

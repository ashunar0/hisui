import { Button, Menu } from "../../../../lib/library/ui";

export const MenuSample = () => (
  <div>
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button emphasis="outline">請求書の操作</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="edit">編集</Menu.Item>
        <Menu.Item value="copy">複製</Menu.Item>
        <Menu.Item value="send" disabled>
          送付
        </Menu.Item>
        <Menu.Root>
          <Menu.TriggerItem>出力</Menu.TriggerItem>
          <Menu.Content>
            <Menu.Item value="pdf">PDF</Menu.Item>
            <Menu.Item value="csv">CSV</Menu.Item>
          </Menu.Content>
        </Menu.Root>
        <Menu.Separator />
        <Menu.Item value="delete" tone="danger">
          削除
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  </div>
);

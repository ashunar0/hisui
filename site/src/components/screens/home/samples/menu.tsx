import { Button, Menu } from "../../../../lib/library/ui";

export const MenuSample = () => (
  <div class="stack">
    <div class="row">
      <Menu.Root>
        <Menu.Trigger asChild>
          <Button variant="outline">請求書の操作</Button>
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
    <Menu.Root aria-label="請求書の操作（右クリック）">
      <Menu.ContextTrigger>
        <div class="context-area">右クリックするか、長押しする範囲</div>
      </Menu.ContextTrigger>
      <Menu.Content>
        <Menu.Item value="edit">編集</Menu.Item>
        <Menu.Item value="copy">複製</Menu.Item>
      </Menu.Content>
    </Menu.Root>
  </div>
);

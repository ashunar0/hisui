import { Button, Menu } from "@hisui-ui/react";

export default function Nested() {
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button variant="outline">一覧の操作</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item value="print">印刷</Menu.Item>
        <Menu.Root>
          <Menu.TriggerItem>出力</Menu.TriggerItem>
          <Menu.Content>
            <Menu.Item value="pdf">PDF</Menu.Item>
            <Menu.Item value="csv">CSV</Menu.Item>
          </Menu.Content>
        </Menu.Root>
      </Menu.Content>
    </Menu.Root>
  );
}

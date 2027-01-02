import { useState } from "react";
import { Button, Menu } from "@hisui-ui/react";

export default function Options() {
  const [isDraftShown, setIsDraftShown] = useState(true);
  const [order, setOrder] = useState("due");

  return (
    <Menu.Root closeOnSelect={false}>
      <Menu.Trigger asChild>
        <Button variant="outline">表示の設定</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.CheckboxItem
          value="draft"
          checked={isDraftShown}
          onCheckedChange={(checked) => setIsDraftShown(checked)}
        >
          下書きを表示
        </Menu.CheckboxItem>
        <Menu.Separator />
        <Menu.RadioItemGroup value={order} onValueChange={(details) => setOrder(details.value)}>
          <Menu.ItemGroupLabel>並べ替え</Menu.ItemGroupLabel>
          <Menu.RadioItem value="due">支払期限の近い順</Menu.RadioItem>
          <Menu.RadioItem value="amount">金額の大きい順</Menu.RadioItem>
        </Menu.RadioItemGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

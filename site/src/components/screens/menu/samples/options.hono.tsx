import { signal } from "hono/jsx/signal";
import { Button, Menu } from "@hisui-ui/hono";

const isDraftShown = signal(true);
const order = signal("due");

export default function Options() {
  return (
    <Menu.Root closeOnSelect={false}>
      <Menu.Trigger asChild>
        <Button variant="outline">表示の設定</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.CheckboxItem
          value="draft"
          checked={isDraftShown}
          onCheckedChange={(checked) => (isDraftShown.value = checked)}
        >
          下書きを表示
        </Menu.CheckboxItem>
        <Menu.Separator />
        <Menu.RadioItemGroup
          value={order}
          onValueChange={(details) => (order.value = details.value)}
        >
          <Menu.ItemGroupLabel>並べ替え</Menu.ItemGroupLabel>
          <Menu.RadioItem value="due">支払期限の近い順</Menu.RadioItem>
          <Menu.RadioItem value="amount">金額の大きい順</Menu.RadioItem>
        </Menu.RadioItemGroup>
      </Menu.Content>
    </Menu.Root>
  );
}

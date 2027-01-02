import { signal } from "hono/jsx/signal";
import { Button, Tabs } from "@hisui-ui/hono";

const tab = signal("client");

export default function Controlled() {
  return (
    <Tabs.Root value={tab} onValueChange={(details) => (tab.value = details.value)}>
      <Tabs.List aria-label="請求書の入力">
        <Tabs.Trigger value="client">取引先</Tabs.Trigger>
        <Tabs.Trigger value="items">明細</Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="client" style={{ paddingTop: "1rem" }}>
        <Button onClick={() => (tab.value = "items")}>明細に進む</Button>
      </Tabs.Content>
      <Tabs.Content value="items" style={{ paddingTop: "1rem" }}>
        <Button variant="outline" onClick={() => (tab.value = "client")}>
          取引先に戻る
        </Button>
      </Tabs.Content>
    </Tabs.Root>
  );
}

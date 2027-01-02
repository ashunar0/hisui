import { Tabs } from "@hisui-ui/react";

export default function Plain() {
  return (
    <Tabs.Root variant="plain" defaultValue="all">
      <Tabs.List aria-label="請求書の一覧">
        <Tabs.Trigger value="all">すべて</Tabs.Trigger>
        <Tabs.Trigger value="unpaid">未入金</Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="all" style={{ paddingTop: "1rem" }}>
        24 件の請求書があります。
      </Tabs.Content>
      <Tabs.Content value="unpaid" style={{ paddingTop: "1rem" }}>
        未入金の請求書は 3 件です。
      </Tabs.Content>
    </Tabs.Root>
  );
}

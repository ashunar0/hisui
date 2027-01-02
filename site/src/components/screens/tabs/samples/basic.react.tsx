import { Tabs } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Tabs.Root defaultValue="detail">
      <Tabs.List aria-label="請求書">
        <Tabs.Trigger value="detail">詳細</Tabs.Trigger>
        <Tabs.Trigger value="history">履歴</Tabs.Trigger>
        <Tabs.Trigger value="archive" disabled>
          控え
        </Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="detail" className="pt-4">
        サンプル商事への 12 月分の請求書です。
      </Tabs.Content>
      <Tabs.Content value="history" className="pt-4">
        2026/12/25 に作成しました。
      </Tabs.Content>
    </Tabs.Root>
  );
}

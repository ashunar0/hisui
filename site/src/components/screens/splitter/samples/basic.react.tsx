import { Splitter } from "@hisui-ui/react";

export default function Basic() {
  return (
    <div style={{ height: "12rem" }}>
      <Splitter.Root
        panels={[
          { id: "list", minSize: 20 },
          { id: "detail", minSize: 40 },
        ]}
        defaultSize={[30, 70]}
      >
        <Splitter.Panel id="list">
          <div style={{ padding: "1rem" }}>請求書の一覧</div>
        </Splitter.Panel>
        <Splitter.ResizeTrigger id="list:detail" aria-label="一覧の幅">
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel id="detail">
          <div style={{ padding: "1rem" }}>請求書の詳細</div>
        </Splitter.Panel>
      </Splitter.Root>
    </div>
  );
}

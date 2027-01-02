import { Splitter } from "@hisui-ui/react";

export default function Vertical() {
  return (
    <div style={{ height: "16rem" }}>
      <Splitter.Root
        orientation="vertical"
        panels={[
          { id: "preview", minSize: 30 },
          { id: "items", minSize: 20 },
        ]}
        defaultSize={[60, 40]}
      >
        <Splitter.Panel id="preview">
          <div style={{ padding: "1rem" }}>プレビュー</div>
        </Splitter.Panel>
        <Splitter.ResizeTrigger id="preview:items" aria-label="プレビューの高さ">
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel id="items">
          <div style={{ padding: "1rem" }}>明細</div>
        </Splitter.Panel>
      </Splitter.Root>
    </div>
  );
}

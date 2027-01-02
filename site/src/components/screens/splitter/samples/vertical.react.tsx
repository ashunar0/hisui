import { Splitter } from "@hisui-ui/react";

export default function Vertical() {
  return (
    <div className="h-64">
      <Splitter.Root
        orientation="vertical"
        panels={[
          { id: "preview", minSize: 30 },
          { id: "items", minSize: 20 },
        ]}
        defaultSize={[60, 40]}
      >
        <Splitter.Panel id="preview">
          <div className="p-4">プレビュー</div>
        </Splitter.Panel>
        <Splitter.ResizeTrigger id="preview:items" aria-label="プレビューの高さ">
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel id="items">
          <div className="p-4">明細</div>
        </Splitter.Panel>
      </Splitter.Root>
    </div>
  );
}

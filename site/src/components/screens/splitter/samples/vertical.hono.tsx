import { Splitter } from "@hisui-ui/hono";

export default function Vertical() {
  return (
    <div class="h-64">
      <Splitter.Root
        orientation="vertical"
        panels={[
          { id: "preview", minSize: 30 },
          { id: "items", minSize: 20 },
        ]}
        defaultSize={[60, 40]}
      >
        <Splitter.Panel id="preview">
          <div class="p-4">プレビュー</div>
        </Splitter.Panel>
        <Splitter.ResizeTrigger id="preview:items" aria-label="プレビューの高さ">
          <Splitter.ResizeTriggerIndicator />
        </Splitter.ResizeTrigger>
        <Splitter.Panel id="items">
          <div class="p-4">明細</div>
        </Splitter.Panel>
      </Splitter.Root>
    </div>
  );
}

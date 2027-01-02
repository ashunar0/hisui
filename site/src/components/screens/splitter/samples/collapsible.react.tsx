import { useState } from "react";
import { Button, Splitter } from "@hisui-ui/react";

export default function Collapsible() {
  const [size, setSize] = useState([30, 70]);

  const isListOpen = size[0] !== 0;
  return (
    <>
      <Button variant="outline" onClick={() => setSize(isListOpen ? [0, 100] : [30, 70])}>
        {isListOpen ? "一覧を非表示" : "一覧を表示"}
      </Button>
      <div style={{ height: "12rem" }}>
        <Splitter.Root
          panels={[{ id: "list", minSize: 20, collapsible: true }, { id: "detail" }]}
          size={size}
          onResize={(details) => setSize(details.size)}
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
    </>
  );
}

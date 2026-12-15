"use client";

import { Splitter as ArkSplitter } from "@ark-ui/react/splitter";
import type { ComponentProps } from "react";
import "./splitter.css";

// 動きは Ark UI（Zag.js）、見た目は splitter.css。
// data-scope と data-part は Ark UI も付けるが、見た目のある部品では {...props} の後ろにも書く（理由は menu.tsx と同じ）

function Root(props: ComponentProps<typeof ArkSplitter.Root>) {
  return (
    <ArkSplitter.Root
      {...props}
      data-scope="splitter"
      data-part="root"
    />
  );
}

function Panel(props: ComponentProps<typeof ArkSplitter.Panel>) {
  return (
    <ArkSplitter.Panel
      {...props}
      data-scope="splitter"
      data-part="panel"
    />
  );
}

function ResizeTrigger(props: ComponentProps<typeof ArkSplitter.ResizeTrigger>) {
  return (
    <ArkSplitter.ResizeTrigger
      {...props}
      data-scope="splitter"
      data-part="resize-trigger"
    />
  );
}

/** ResizeTrigger の中に置く。マウスを乗せるか、動かしている間だけ見える */
function ResizeTriggerIndicator(props: ComponentProps<typeof ArkSplitter.ResizeTriggerIndicator>) {
  return (
    <ArkSplitter.ResizeTriggerIndicator
      {...props}
      data-scope="splitter"
      data-part="resize-trigger-indicator"
    />
  );
}

export const Splitter = {
  // 見た目を持たない部品は、Ark UI のものをそのまま出す
  RootProvider: ArkSplitter.RootProvider,
  Context: ArkSplitter.Context,
  Root,
  Panel,
  ResizeTrigger,
  ResizeTriggerIndicator,
};

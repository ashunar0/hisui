"use client";

import { Collapsible } from "@/components/ui/collapsible";

export default function CollapsibleAdvancedOptionsDemo() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>
        <Collapsible.Indicator />
        Show advanced options
      </Collapsible.Trigger>
      <Collapsible.Content>
        <div className="mt-3 flex flex-col gap-3 rounded-md border border-border bg-surface-muted p-4 text-fg-soft text-sm">
          <p>環境変数や CORS 等、普段触らない設定をここに集める。</p>
          <p>高さのアニメーションは CSS だけで動く。</p>
          <p>対応していないブラウザではすぐに開閉する。</p>
        </div>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

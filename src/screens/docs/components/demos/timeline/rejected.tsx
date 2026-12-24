"use client";

import { Timeline } from "@/components/ui/timeline";

const STEPS = [
  { name: "申請", state: "done", note: "完了 12月1日 10:24" },
  { name: "部署承認", state: "rejected", note: "差し戻し 12月2日 9:10" },
  { name: "経理確認", state: "waiting", note: "未着手" },
] as const;

export default function TimelineRejectedDemo() {
  return (
    <Timeline.Root>
      {STEPS.map((step) => (
        <Timeline.Item key={step.name} state={step.state}>
          <Timeline.Indicator />
          <Timeline.Body>
            {step.name}
            <div className="text-fg-muted">{step.note}</div>
          </Timeline.Body>
        </Timeline.Item>
      ))}
    </Timeline.Root>
  );
}

"use client";

import { Megaphone } from "lucide-react";
import { Alert } from "@/components/ui/alert";

const TONES = ["accent", "success", "danger", "warning", "info"] as const;

export default function AlertVariantsDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Alert.Root tone="neutral">
        <Alert.Icon>
          <Megaphone />
        </Alert.Icon>
        <Alert.Title>neutral</Alert.Title>
        <Alert.Description>tone=neutral の例文。</Alert.Description>
      </Alert.Root>
      {TONES.map((tone) => (
        <Alert.Root key={tone} tone={tone}>
          <Alert.Icon />
          <Alert.Title>{tone}</Alert.Title>
          <Alert.Description>tone={tone} の例文。</Alert.Description>
        </Alert.Root>
      ))}
    </div>
  );
}

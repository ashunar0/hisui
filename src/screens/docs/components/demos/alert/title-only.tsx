"use client";

import { Alert } from "@/components/ui/alert";

export default function AlertTitleOnlyDemo() {
  return (
    <Alert.Root tone="info">
      <Alert.Icon />
      <Alert.Title>Read-only mode is active.</Alert.Title>
    </Alert.Root>
  );
}

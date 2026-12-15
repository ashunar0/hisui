"use client";

import { PinInput } from "@/components/ui/pin-input";

export default function PinInputUsageDemo() {
  return (
    <PinInput.Root count={4}>
      <PinInput.Label>Verification code</PinInput.Label>
      <PinInput.Control>
        <PinInput.Input />
      </PinInput.Control>
    </PinInput.Root>
  );
}

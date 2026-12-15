"use client";

import { PinInput } from "@/components/ui/pin-input";

export default function PinInputMaskedDemo() {
  return (
    <PinInput.Root count={4} mask>
      <PinInput.Label>Card PIN</PinInput.Label>
      <PinInput.Control>
        <PinInput.Input />
      </PinInput.Control>
    </PinInput.Root>
  );
}

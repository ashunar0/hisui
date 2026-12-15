"use client";

import { PinInput } from "@/components/ui/pin-input";

export default function PinInputOtpDemo() {
  return (
    <PinInput.Root count={6} otp>
      <PinInput.Label>One-time code</PinInput.Label>
      <PinInput.Control>
        <PinInput.Input />
      </PinInput.Control>
    </PinInput.Root>
  );
}

"use client";

import { PasswordInput } from "@/components/ui/password-input";

const STYLES = [
  { label: "outline" },
  { label: "subtle", emphasis: "subtle" },
  { label: "flushed", flushed: true },
] as const;

export default function PasswordInputVariantsDemo() {
  return (
    <div className="flex w-72 flex-col gap-4">
      {STYLES.map(({ label, ...style }) => (
        <PasswordInput.Root key={label} {...style}>
          <PasswordInput.Label>{label}</PasswordInput.Label>
          <PasswordInput.Control>
            <PasswordInput.Input
              placeholder={label}
              defaultValue="hunter2"
            />
            <PasswordInput.VisibilityTrigger />
          </PasswordInput.Control>
        </PasswordInput.Root>
      ))}
    </div>
  );
}

"use client";

import { Card } from "@/components/ui/card";

const VARIANTS = [
  { label: "elevated", code: "elevated", props: { elevated: true } },
  { label: "outline", code: 'emphasis="outline"', props: { emphasis: "outline" } },
  { label: "subtle", code: 'emphasis="subtle"', props: { emphasis: "subtle" } },
] as const;

export default function CardVariantsDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {VARIANTS.map(({ label, code, props }) => (
        <Card.Root key={label} {...props}>
          <Card.Header>
            <Card.Title>{label}</Card.Title>
            <Card.Description>{code}</Card.Description>
          </Card.Header>
          <Card.Body>
            <p className="text-fg-soft text-sm">Sample body text.</p>
          </Card.Body>
        </Card.Root>
      ))}
    </div>
  );
}

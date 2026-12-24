"use client";

import { Field } from "@/components/ui/field";

export default function FieldOptionalDemo() {
  return (
    <div className="w-80">
      <Field.Root>
        <Field.Label optional>備考</Field.Label>
        <Field.Textarea />
      </Field.Root>
    </div>
  );
}

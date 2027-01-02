import { Field, NumberInput } from "@hisui-ui/react";

export default function Negative() {
  return (
    <Field.Root>
      <Field.Label>調整額</Field.Label>
      <NumberInput name="adjustment" unit="円" allowNegative defaultValue="-3000" />
    </Field.Root>
  );
}

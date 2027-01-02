import { Field, NumberInput } from "@hisui-ui/react";

export default function Fraction() {
  return (
    <Field.Root>
      <Field.Label>源泉徴収税率</Field.Label>
      <NumberInput name="taxRate" unit="%" fractionDigits={2} defaultValue="10.21" />
    </Field.Root>
  );
}

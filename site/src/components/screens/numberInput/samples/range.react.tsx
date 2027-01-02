import { Field, NumberInput } from "@hisui-ui/react";

export default function Range() {
  return (
    <Field.Root>
      <Field.Label>数量</Field.Label>
      <NumberInput name="quantity" unit="個" min={1} max={100} defaultValue="120" />
      <Field.HelperText>1〜100 の範囲で入力してください。</Field.HelperText>
    </Field.Root>
  );
}

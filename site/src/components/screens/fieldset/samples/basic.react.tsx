import { Field, Fieldset } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Fieldset.Root>
      <Fieldset.Legend>請求先</Fieldset.Legend>
      <Fieldset.HelperText>請求書の宛名に使用します。</Fieldset.HelperText>
      <Field.Root>
        <Field.Label>郵便番号</Field.Label>
        <Field.Input name="postalCode" />
      </Field.Root>
      <Field.Root>
        <Field.Label>住所</Field.Label>
        <Field.Input name="address" />
      </Field.Root>
    </Fieldset.Root>
  );
}

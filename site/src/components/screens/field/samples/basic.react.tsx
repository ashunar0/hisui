import { Field } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Field.Root required>
      <Field.Label>
        拠点名
        <Field.RequiredIndicator />
      </Field.Label>
      <Field.Input name="name" />
      <Field.HelperText>請求書に表示されます。</Field.HelperText>
    </Field.Root>
  );
}

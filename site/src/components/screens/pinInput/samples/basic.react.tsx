import { Field, PinInput } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Field.Root required>
      <Field.Label>認証コード</Field.Label>
      <PinInput name="code" />
      <Field.HelperText>メールに記載された 6 桁の数字を入力してください。</Field.HelperText>
    </Field.Root>
  );
}

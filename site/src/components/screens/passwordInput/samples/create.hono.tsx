import { Field, PasswordInput } from "@hisui-ui/hono";

export default function Create() {
  return (
    <Field.Root required>
      <Field.Label>新しいパスワード</Field.Label>
      <PasswordInput name="newPassword" autocomplete="new-password" minlength={12} />
      <Field.HelperText>12 文字以上で入力してください。</Field.HelperText>
    </Field.Root>
  );
}

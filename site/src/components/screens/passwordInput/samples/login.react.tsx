import { Field, PasswordInput } from "@hisui-ui/react";

export default function Login() {
  return (
    <Field.Root required>
      <Field.Label>パスワード</Field.Label>
      <PasswordInput name="password" autoComplete="current-password" />
    </Field.Root>
  );
}

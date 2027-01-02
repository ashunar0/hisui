import { Field, PasswordInput } from "@hisui-ui/hono";

export default function Login() {
  return (
    <Field.Root required>
      <Field.Label>パスワード</Field.Label>
      <PasswordInput name="password" autocomplete="current-password" />
    </Field.Root>
  );
}

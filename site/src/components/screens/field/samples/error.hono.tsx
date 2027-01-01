import { computed, signal } from "hono/jsx/signal";
import { Field } from "@hisui-ui/hono";

const email = signal("sato@");
const isInvalid = computed(() => !/^\S+@\S+\.\S+$/.test(email.value));

export default function ErrorField() {
  return (
    <Field.Root invalid={isInvalid}>
      <Field.Label>メールアドレス</Field.Label>
      <Field.Input
        type="email"
        value={email}
        onInput={(event) => (email.value = (event.target as HTMLInputElement).value)}
      />
      <Field.ErrorText>メールアドレスの形式で入力してください。</Field.ErrorText>
    </Field.Root>
  );
}

import { computed, signal } from "hono/jsx/signal";
import { Field, TagsInput } from "@hisui-ui/hono";

const emails = signal(["keiri@example.com", "soumu@"]);
const isInvalid = computed(() => emails.value.some((email) => !/^\S+@\S+\.\S+$/.test(email)));

export default function Validation() {
  return (
    <Field.Root invalid={isInvalid}>
      <Field.Label>送付先</Field.Label>
      <TagsInput value={emails} onValueChange={(details) => (emails.value = details.value)} />
      <Field.ErrorText>メールアドレスの形式で入力してください。</Field.ErrorText>
    </Field.Root>
  );
}

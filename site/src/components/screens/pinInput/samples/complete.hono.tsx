import { signal } from "hono/jsx/signal";
import { Field, PinInput } from "@hisui-ui/hono";

const code = signal("");

export default function Complete() {
  return (
    <Field.Root>
      <Field.Label>認証コード</Field.Label>
      <PinInput length={4} onValueComplete={(details) => (code.value = details.value)} />
      <Field.HelperText>{code.value && `${code.value} を確認しています`}</Field.HelperText>
    </Field.Root>
  );
}

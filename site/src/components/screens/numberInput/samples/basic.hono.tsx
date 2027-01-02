import { signal } from "hono/jsx/signal";
import { Field, NumberInput } from "@hisui-ui/hono";

const amount = signal("1280000");

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>請求金額</Field.Label>
      <NumberInput
        name="amount"
        unit="円"
        value={amount}
        onValueChange={(details) => (amount.value = details.value)}
      />
    </Field.Root>
  );
}

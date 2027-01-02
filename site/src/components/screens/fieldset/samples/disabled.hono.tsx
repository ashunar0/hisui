import { signal } from "hono/jsx/signal";
import { Checkbox, Field, Fieldset } from "@hisui-ui/hono";

const isSame = signal(true);

export default function Disabled() {
  return (
    <>
      <Checkbox
        checked={isSame}
        onChange={(event) => (isSame.value = (event.target as HTMLInputElement).checked)}
      >
        請求先と同じ
      </Checkbox>
      <Fieldset.Root disabled={isSame}>
        <Fieldset.Legend>送付先</Fieldset.Legend>
        <Field.Root>
          <Field.Label>住所</Field.Label>
          <Field.Input name="shippingAddress" />
        </Field.Root>
      </Fieldset.Root>
    </>
  );
}

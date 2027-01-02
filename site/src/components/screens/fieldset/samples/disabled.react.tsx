import { useState } from "react";
import { Checkbox, Field, Fieldset } from "@hisui-ui/react";

export default function Disabled() {
  const [isSame, setIsSame] = useState(true);

  return (
    <>
      <Checkbox checked={isSame} onChange={(event) => setIsSame(event.target.checked)}>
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

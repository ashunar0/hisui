import { useState } from "react";
import { Field, NumberInput } from "@hisui-ui/react";

export default function Basic() {
  const [amount, setAmount] = useState("1280000");

  return (
    <Field.Root>
      <Field.Label>請求金額</Field.Label>
      <NumberInput
        name="amount"
        unit="円"
        value={amount}
        onValueChange={(details) => setAmount(details.value)}
      />
    </Field.Root>
  );
}

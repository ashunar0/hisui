import { useState } from "react";
import { Field, PinInput } from "@hisui-ui/react";

export default function Complete() {
  const [code, setCode] = useState("");

  return (
    <Field.Root>
      <Field.Label>認証コード</Field.Label>
      <PinInput length={4} onValueComplete={(details) => setCode(details.value)} />
      <Field.HelperText>{code && `${code} を確認しています`}</Field.HelperText>
    </Field.Root>
  );
}

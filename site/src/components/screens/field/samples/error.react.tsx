import { useState } from "react";
import { Field } from "@hisui-ui/react";

export default function ErrorField() {
  const [email, setEmail] = useState("sato@");
  const isInvalid = !/^\S+@\S+\.\S+$/.test(email);

  return (
    <Field.Root invalid={isInvalid}>
      <Field.Label>メールアドレス</Field.Label>
      <Field.Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <Field.ErrorText>メールアドレスの形式で入力してください。</Field.ErrorText>
    </Field.Root>
  );
}

import { useState } from "react";
import { Field, TagsInput } from "@hisui-ui/react";

export default function Validation() {
  const [emails, setEmails] = useState(["keiri@example.com", "soumu@"]);

  const isInvalid = emails.some((email) => !/^\S+@\S+\.\S+$/.test(email));

  return (
    <Field.Root invalid={isInvalid}>
      <Field.Label>送付先</Field.Label>
      <TagsInput value={emails} onValueChange={(details) => setEmails(details.value)} />
      <Field.ErrorText>メールアドレスの形式で入力してください。</Field.ErrorText>
    </Field.Root>
  );
}

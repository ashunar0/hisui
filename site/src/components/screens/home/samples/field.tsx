import { Field } from "../../../../lib/library/ui";

export const FieldSample = () => (
  <div class="stack">
    <Field.Root required>
      <Field.Label>
        拠点名
        <Field.RequiredIndicator />
      </Field.Label>
      <Field.Input name="name" />
      <Field.HelperText>請求書に表示されます。</Field.HelperText>
    </Field.Root>
    <Field.Root invalid>
      <Field.Label>メールアドレス</Field.Label>
      <Field.Input type="email" defaultValue="sato@" />
      <Field.ErrorText>メールアドレスの形式で入力してください。</Field.ErrorText>
    </Field.Root>
  </div>
);

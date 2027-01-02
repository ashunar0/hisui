import { Field } from "@hisui-ui/hono";

export default function Rows() {
  return (
    <Field.Root>
      <Field.Label>差し戻しの理由</Field.Label>
      <Field.Textarea rows={6} name="reason" />
      <Field.HelperText>申請者に通知されます。</Field.HelperText>
    </Field.Root>
  );
}

import { Field, TimeInput } from "@hisui-ui/react";

export default function Limit() {
  return (
    <Field.Root>
      <Field.Label>受付時刻</Field.Label>
      <TimeInput name="receptionTime" min="09:00" max="18:00" defaultValue="09:30" />
      <Field.HelperText>9:00〜18:00 の範囲で入力してください。</Field.HelperText>
    </Field.Root>
  );
}

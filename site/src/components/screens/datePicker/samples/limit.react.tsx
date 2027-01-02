import { DatePicker, Field } from "@hisui-ui/react";

export default function Limit() {
  return (
    <Field.Root>
      <Field.Label>振込日</Field.Label>
      <DatePicker.Root min="2027-01-04" max="2027-01-29" defaultValue={["2027-01-15"]}>
        <DatePicker.Control>
          <DatePicker.Input />
          <DatePicker.Trigger />
        </DatePicker.Control>
        <DatePicker.Content />
      </DatePicker.Root>
      <Field.HelperText>2027/01/04〜2027/01/29 の範囲で選択してください。</Field.HelperText>
    </Field.Root>
  );
}

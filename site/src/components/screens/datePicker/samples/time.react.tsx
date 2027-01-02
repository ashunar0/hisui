import { DatePicker, Field, Fieldset, TimeInput } from "@hisui-ui/react";

export default function DateAndTime() {
  return (
    <Fieldset.Root>
      <Fieldset.Legend>公開日時</Fieldset.Legend>
      <Field.Root>
        <Field.Label>日付</Field.Label>
        <DatePicker.Root name="date" defaultValue={["2027-02-01"]}>
          <DatePicker.Control>
            <DatePicker.Input />
            <DatePicker.Trigger />
          </DatePicker.Control>
          <DatePicker.Content />
        </DatePicker.Root>
      </Field.Root>
      <Field.Root>
        <Field.Label>時刻</Field.Label>
        <TimeInput name="time" defaultValue="09:00" />
      </Field.Root>
    </Fieldset.Root>
  );
}

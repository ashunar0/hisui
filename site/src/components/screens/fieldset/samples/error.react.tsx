import { DatePicker, Field, Fieldset } from "@hisui-ui/react";

export default function ErrorFieldset() {
  return (
    <Fieldset.Root invalid>
      <Fieldset.Legend>契約期間</Fieldset.Legend>
      <Field.Root invalid>
        <Field.Label>開始日</Field.Label>
        <DatePicker.Root name="start" defaultValue={["2027-04-01"]}>
          <DatePicker.Control>
            <DatePicker.Input />
            <DatePicker.Trigger />
          </DatePicker.Control>
          <DatePicker.Content />
        </DatePicker.Root>
      </Field.Root>
      <Field.Root invalid>
        <Field.Label>終了日</Field.Label>
        <DatePicker.Root name="end" defaultValue={["2027-03-31"]}>
          <DatePicker.Control>
            <DatePicker.Input />
            <DatePicker.Trigger />
          </DatePicker.Control>
          <DatePicker.Content />
        </DatePicker.Root>
      </Field.Root>
      <Fieldset.ErrorText>終了日は、開始日以降の日付を入力してください。</Fieldset.ErrorText>
    </Fieldset.Root>
  );
}

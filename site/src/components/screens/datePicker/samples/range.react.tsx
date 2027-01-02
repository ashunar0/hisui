import { DatePicker, Field } from "@hisui-ui/react";

export default function Range() {
  return (
    <Field.Root>
      <Field.Label>請求期間</Field.Label>
      <DatePicker.Root selectionMode="range" defaultValue={["2026-12-01", "2026-12-31"]}>
        <DatePicker.Control>
          <DatePicker.Input />
          <DatePicker.RangeSeparator />
          <DatePicker.Input index={1} />
          <DatePicker.Trigger />
        </DatePicker.Control>
        <DatePicker.Content />
      </DatePicker.Root>
    </Field.Root>
  );
}

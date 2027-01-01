import { DatePicker } from "../../../../lib/library/ui";

export const DatePickerSample = () => (
  <div class="stack">
    <DatePicker.Root defaultValue={["2026-12-28"]}>
      <DatePicker.Label>支払期限</DatePicker.Label>
      <DatePicker.Control>
        <DatePicker.Input />
        <DatePicker.Trigger />
      </DatePicker.Control>
      <DatePicker.Content />
    </DatePicker.Root>
    <DatePicker.Root selectionMode="range" defaultValue={["2026-12-08", "2026-12-24"]}>
      <DatePicker.Label>請求期間</DatePicker.Label>
      <DatePicker.Control>
        <DatePicker.Input />
        <DatePicker.RangeSeparator />
        <DatePicker.Input index={1} />
        <DatePicker.Trigger />
      </DatePicker.Control>
      <DatePicker.Content />
    </DatePicker.Root>
  </div>
);

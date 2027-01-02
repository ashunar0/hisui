import { signal } from "hono/jsx/signal";
import { DatePicker, Field } from "@hisui-ui/hono";

const dueDate = signal(["2027-01-29"]);

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>支払期限</Field.Label>
      <DatePicker.Root
        name="dueDate"
        value={dueDate}
        onValueChange={(details) => (dueDate.value = details.value)}
      >
        <DatePicker.Control>
          <DatePicker.Input />
          <DatePicker.Trigger />
        </DatePicker.Control>
        <DatePicker.Content />
      </DatePicker.Root>
    </Field.Root>
  );
}

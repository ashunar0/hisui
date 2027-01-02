import { useState } from "react";
import { DatePicker, Field } from "@hisui-ui/react";

export default function Basic() {
  const [dueDate, setDueDate] = useState(["2027-01-29"]);

  return (
    <Field.Root>
      <Field.Label>支払期限</Field.Label>
      <DatePicker.Root
        name="dueDate"
        value={dueDate}
        onValueChange={(details) => setDueDate(details.value)}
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

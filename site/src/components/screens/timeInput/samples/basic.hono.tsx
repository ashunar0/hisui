import { signal } from "hono/jsx/signal";
import { Field, TimeInput } from "@hisui-ui/hono";

const startTime = signal("09:30");

export default function Basic() {
  return (
    <Field.Root>
      <Field.Label>開始時刻</Field.Label>
      <TimeInput
        name="startTime"
        value={startTime}
        onValueChange={(details) => (startTime.value = details.value)}
      />
    </Field.Root>
  );
}

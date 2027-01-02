import { useState } from "react";
import { Field, TimeInput } from "@hisui-ui/react";

export default function Basic() {
  const [startTime, setStartTime] = useState("09:30");

  return (
    <Field.Root>
      <Field.Label>開始時刻</Field.Label>
      <TimeInput
        name="startTime"
        value={startTime}
        onValueChange={(details) => setStartTime(details.value)}
      />
    </Field.Root>
  );
}

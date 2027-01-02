import { Field, RadioGroup } from "@hisui-ui/hono";

export default function Horizontal() {
  return (
    <Field.Root>
      <Field.Label>敬称</Field.Label>
      <RadioGroup
        name="honorific"
        orientation="horizontal"
        defaultValue="company"
        items={[
          { label: "御中", value: "company" },
          { label: "様", value: "person" },
        ]}
      />
    </Field.Root>
  );
}

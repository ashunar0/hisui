import { Affix, Field } from "@hisui-ui/react";

export default function Url() {
  return (
    <Field.Root>
      <Field.Label>会社 ID</Field.Label>
      <Affix before="https://" after=".example.com">
        <Field.Input name="companyId" defaultValue="sample" />
      </Affix>
    </Field.Root>
  );
}

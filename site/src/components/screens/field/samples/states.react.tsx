import { Field } from "@hisui-ui/react";

export default function States() {
  return (
    <>
      <Field.Root>
        <Field.Label optional>部署名</Field.Label>
        <Field.Input name="department" />
      </Field.Root>
      <Field.Root readOnly>
        <Field.Label>登録番号</Field.Label>
        <Field.Input defaultValue="T1234567890123" />
      </Field.Root>
      <Field.Root disabled>
        <Field.Label>契約番号</Field.Label>
        <Field.Input defaultValue="C-1042" />
      </Field.Root>
    </>
  );
}

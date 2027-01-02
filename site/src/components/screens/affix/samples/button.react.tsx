import { Affix, Button, Field } from "@hisui-ui/react";

export default function ButtonAffix() {
  return (
    <Field.Root>
      <Field.Label>郵便番号</Field.Label>
      <Affix after={<Button variant="outline">住所を検索</Button>}>
        <Field.Input name="postalCode" placeholder="100-0001" />
      </Affix>
    </Field.Root>
  );
}

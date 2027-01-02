import { Collapsible, Field } from "@hisui-ui/react";

export default function Form() {
  return (
    <Collapsible.Root defaultOpen>
      <Collapsible.Trigger>詳細な条件</Collapsible.Trigger>
      <Collapsible.Content>
        <Field.Root>
          <Field.Label>請求書番号</Field.Label>
          <Field.Input name="invoiceId" />
        </Field.Root>
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

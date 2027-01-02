import { Checkbox, Field } from "@hisui-ui/react";

export default function Group() {
  return (
    <Field.Root>
      <Field.Label>出力する項目</Field.Label>
      <Checkbox.Group>
        <Checkbox name="columns" value="number" defaultChecked>
          請求書番号
        </Checkbox>
        <Checkbox name="columns" value="client" defaultChecked>
          取引先
        </Checkbox>
        <Checkbox name="columns" value="note">
          備考
        </Checkbox>
      </Checkbox.Group>
    </Field.Root>
  );
}

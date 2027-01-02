import { Combobox, Field, useComboboxCollection } from "@hisui-ui/react";

const subjects = [
  { label: "12月分のご請求", value: "12月分のご請求" },
  { label: "保守費用のご請求", value: "保守費用のご請求" },
];

export default function Custom() {
  const list = useComboboxCollection({ items: subjects });
  return (
    <Field.Root>
      <Field.Label>件名</Field.Label>
      <Combobox.Root {...list} allowCustomValue name="subject">
        <Combobox.Control>
          <Combobox.Input placeholder="件名を入力" />
          <Combobox.Trigger />
        </Combobox.Control>
        <Combobox.Content>
          {list.collection.items.map((item) => (
            <Combobox.Item key={item.value} item={item}>
              <Combobox.ItemText>{item.label}</Combobox.ItemText>
              <Combobox.ItemIndicator />
            </Combobox.Item>
          ))}
          <Combobox.Empty />
        </Combobox.Content>
      </Combobox.Root>
    </Field.Root>
  );
}

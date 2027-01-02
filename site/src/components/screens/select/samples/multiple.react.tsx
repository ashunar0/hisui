import { createListCollection, Field, Select } from "@hisui-ui/react";

const groups = [
  {
    label: "本社",
    items: [
      { label: "営業部", value: "sales" },
      { label: "経理部", value: "accounting" },
    ],
  },
  {
    label: "大阪支店",
    items: [
      { label: "営業課", value: "osaka-sales" },
      { label: "総務課", value: "osaka-general" },
    ],
  },
];
const collection = createListCollection({ items: groups.flatMap((group) => group.items) });

export default function Multiple() {
  return (
    <Field.Root>
      <Field.Label>部署</Field.Label>
      <Select.Root collection={collection} multiple defaultValue={["sales"]}>
        <Select.Control>
          <Select.Trigger>
            <Select.ValueText placeholder="選択してください" />
            <Select.Indicator />
          </Select.Trigger>
        </Select.Control>
        <Select.Content>
          {groups.map((group) => (
            <Select.ItemGroup key={group.label}>
              <Select.ItemGroupLabel>{group.label}</Select.ItemGroupLabel>
              {group.items.map((item) => (
                <Select.Item key={item.value} item={item}>
                  <Select.ItemText>{item.label}</Select.ItemText>
                  <Select.ItemIndicator />
                </Select.Item>
              ))}
            </Select.ItemGroup>
          ))}
        </Select.Content>
        <Select.HiddenSelect />
      </Select.Root>
    </Field.Root>
  );
}

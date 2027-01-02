import { Combobox, Field, useComboboxCollection } from "@hisui-ui/react";

const departments = [
  { label: "営業部", value: "sales", kana: "えいぎょうぶ" },
  { label: "経理部", value: "accounting", kana: "けいりぶ" },
  { label: "人事部", value: "hr", kana: "じんじぶ" },
  { label: "情報システム部", value: "it", kana: "じょうほうしすてむぶ" },
];

export default function Multiple() {
  const list = useComboboxCollection({ items: departments, keywords: (item) => item.kana });
  return (
    <Field.Root>
      <Field.Label>公開する部署</Field.Label>
      <Combobox.Root {...list} multiple defaultValue={["sales", "hr"]}>
        <Combobox.Control>
          <Combobox.Input tags placeholder="部署を検索" />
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

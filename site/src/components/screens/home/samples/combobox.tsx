import { Combobox, useComboboxCollection } from "../../../../lib/library/ui";

const departments = [
  { label: "営業部", value: "sales", kana: "えいぎょうぶ" },
  { label: "経理部", value: "accounting", kana: "けいりぶ" },
  { label: "人事部", value: "hr", kana: "じんじぶ" },
  { label: "情報システム部", value: "it", kana: "じょうほうしすてむぶ" },
];

export function ComboboxSample() {
  const list = useComboboxCollection({ items: departments, keywords: (item) => item.kana });
  return (
    <Combobox.Root {...list}>
      <Combobox.Label>部署</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input placeholder="部署を検索" />
        <Combobox.ClearTrigger />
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
  );
}

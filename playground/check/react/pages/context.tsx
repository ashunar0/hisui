// Context の中に並べたボタンと入力欄。状態が変わって描き直されても、押している途中のクリックとフォーカスが残るかを見る
import type { ReactNode } from "react";
import { Combobox } from "@/components/ui/combobox";
import { Listbox, createListCollection } from "@/components/ui/listbox";
import { Menu } from "@/components/ui/menu";
import { Select } from "@/components/ui/select";
import { log } from "../log";

const collection = createListCollection({ items: ["apple", "banana", "cherry"] });

// 後ろに別の要素がある所に、複数の要素を置く
const inside = (text: string) => (
  <>
    <button onClick={() => log("one")}>one</button>
    <button onClick={() => log("two")}>two</button>
    <input aria-label="memo" />
    <output>{text}</output>
  </>
);

const cases: Record<string, ReactNode> = {
  menu: (
    <Menu.Root>
      <div>
        <Menu.Context>{(api) => inside(api.open ? "開" : "閉")}</Menu.Context>
        <Menu.Trigger>trigger</Menu.Trigger>
      </div>
      <Menu.Content>
        <Menu.Item value="a">
          <Menu.ItemContext>{(item) => <><b>a</b><i>{item.highlighted ? "候補" : ""}</i></>}</Menu.ItemContext>
          <span>後ろ</span>
        </Menu.Item>
      </Menu.Content>
    </Menu.Root>
  ),
  listbox: (
    <Listbox.Root collection={collection} selectionMode="multiple">
      <div>
        <Listbox.Context>{(api) => inside(api.value.join("+"))}</Listbox.Context>
        <span>後ろ</span>
      </div>
      <Listbox.Content>
        {collection.items.map((item) => (
          <Listbox.Item key={item} item={item}>
            <Listbox.ItemContext>{(state) => <><b>{item}</b><i>{state.selected ? "選択中" : ""}</i></>}</Listbox.ItemContext>
            <span>後ろ</span>
          </Listbox.Item>
        ))}
      </Listbox.Content>
    </Listbox.Root>
  ),
  select: (
    <Select.Root collection={collection} multiple>
      <div>
        <Select.Context>{(api) => inside(api.value.join("+"))}</Select.Context>
        <Select.Trigger>trigger</Select.Trigger>
      </div>
      <Select.Content>
        {collection.items.map((item) => (
          <Select.Item key={item} item={item}>
            <Select.ItemContext>{(state) => <><b>{item}</b><i>{state.selected ? "選択中" : ""}</i></>}</Select.ItemContext>
            <span>後ろ</span>
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  ),
  combobox: (
    <Combobox.Root collection={collection} multiple>
      <div>
        <Combobox.Context>{(api) => inside(api.value.join("+"))}</Combobox.Context>
        <Combobox.Trigger>trigger</Combobox.Trigger>
        <Combobox.Input />
      </div>
      <Combobox.Content>
        {collection.items.map((item) => (
          <Combobox.Item key={item} item={item}>
            <Combobox.ItemContext>{(state) => <><b>{item}</b><i>{state.selected ? "選択中" : ""}</i></>}</Combobox.ItemContext>
            <span>後ろ</span>
          </Combobox.Item>
        ))}
      </Combobox.Content>
    </Combobox.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

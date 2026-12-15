// Listbox
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Listbox, createListCollection } from "@/components/ui/listbox";
import { log } from "../log";

const items = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];
const all = createListCollection({ items });

type Props = Partial<ComponentProps<typeof Listbox.Root<(typeof items)[0]>>>;
function Basic({ collection = all, children, ...props }: Props) {
  return (
    <Listbox.Root
      collection={collection}
      onValueChange={(d) => log(d.value.join("+") || "空")}
      className="w-64"
      {...props}
    >
      <Listbox.Label>label</Listbox.Label>
      {children}
      <Listbox.Content>
        <Listbox.Empty>empty</Listbox.Empty>
        <Listbox.ItemGroup>
          <Listbox.ItemGroupLabel>group</Listbox.ItemGroupLabel>
          {collection.items.map((item) => (
            <Listbox.Item key={item.value} item={item}>
              <Listbox.ItemText>{item.label}</Listbox.ItemText>
              <Listbox.ItemIndicator />
            </Listbox.Item>
          ))}
        </Listbox.ItemGroup>
      </Listbox.Content>
    </Listbox.Root>
  );
}

function Filter() {
  const [query, setQuery] = useState("");
  const collection = createListCollection({
    items: items.filter((i) => i.label.toLowerCase().includes(query)),
  });
  return (
    <Basic collection={collection}>
      <Listbox.Input
        placeholder="filter"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </Basic>
  );
}

function Controlled() {
  const [value, setValue] = useState(["apple"]);
  const [lock, setLock] = useState(false);
  return (
    <>
      <Button onClick={() => setLock(!lock)}>lock</Button>
      <Basic
        value={value}
        onValueChange={(d) => {
          log("req:" + d.value);
          if (!lock) setValue(d.value);
        }}
      />
    </>
  );
}

const cases: Record<string, ReactNode> = {
  basic: <Basic defaultValue={["apple"]} />,
  multiple: <Basic selectionMode="multiple" defaultValue={["apple"]} />,
  disabled: <Basic disabled />,
  filter: <Filter />,
  controlled: <Controlled />,
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Filter />
      </Dialog.Content>
    </Dialog.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}

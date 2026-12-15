// Combobox。&open で最初から開く（見た目の比較用）
import { useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Popover } from "@/components/ui/popover";
import { Combobox, useListCollection } from "@/components/ui/combobox";
import { log } from "../log";

const items = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "date", label: "Date" },
];
const defaultOpen = new URLSearchParams(location.search).has("open");

type Props = Partial<ComponentProps<typeof Combobox.Root<(typeof items)[0]>>>;
function Basic(props: Props) {
  const { collection, filter } = useListCollection({
    initialItems: items,
    filter: (text, query) => text.toLowerCase().includes(query.toLowerCase()),
  });
  return (
    <Combobox.Root
      collection={collection}
      defaultOpen={defaultOpen}
      onInputValueChange={(d) => filter(d.inputValue)}
      onValueChange={(d) => log(d.value.join("+") || "空")}
      onOpenChange={(d) => log("open:" + d.open)}
      {...props}
    >
      <Combobox.Label>label</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input placeholder="placeholder" />
        <Combobox.ClearTrigger />
        <Combobox.Trigger />
      </Combobox.Control>
      <Combobox.Content>
        <Combobox.Empty>empty</Combobox.Empty>
        <Combobox.ItemGroup>
          <Combobox.ItemGroupLabel>group</Combobox.ItemGroupLabel>
          {collection.items.map((item) => (
            <Combobox.Item key={item.value} item={item}>
              <Combobox.ItemText>{item.label}</Combobox.ItemText>
              <Combobox.ItemIndicator />
            </Combobox.Item>
          ))}
        </Combobox.ItemGroup>
      </Combobox.Content>
    </Combobox.Root>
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
  basic: <Basic />,
  selected: <Basic defaultValue={["apple"]} />,
  multiple: <Basic multiple />,
  disabled: <Basic disabled />,
  controlled: <Controlled />,
  field: (
    <Field.Root invalid required>
      <Field.Label>label</Field.Label>
      <Basic />
      <Field.ErrorText>error</Field.ErrorText>
    </Field.Root>
  ),
  inDialog: (
    <Dialog.Root defaultOpen>
      <Dialog.Content>
        <Dialog.Title>T</Dialog.Title>
        <Basic />
      </Dialog.Content>
    </Dialog.Root>
  ),
  inPopover: (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button>popover</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Basic />
      </Popover.Content>
    </Popover.Root>
  ),
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
